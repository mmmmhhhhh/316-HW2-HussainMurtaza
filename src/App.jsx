import EditSongModal from './components/EditSongModal.jsx';
import EditSong_Transaction from './transactions/EditSong_Transaction.js';
import RemoveSong_Transaction from './transactions/RemoveSong_Transaction.js';
import AddSong_Transaction from './transactions/AddSong_Transaction.js';
import DuplicateSong_Transaction from './transactions/DuplicateSong_Transaction.js';
import DuplicatePlaylist_Transaction from './transactions/DuplicatePlaylist_Transaction.js';






import React from 'react';
import './App.css';

// IMPORT DATA MANAGEMENT AND TRANSACTION STUFF
import DBManager from './db/DBManager';
import { jsTPS } from 'jstps';

// OUR TRANSACTIONS
import MoveSong_Transaction from './transactions/MoveSong_Transaction.js';

// THESE REACT COMPONENTS ARE MODALS
import DeleteListModal from './components/DeleteListModal.jsx';

// THESE REACT COMPONENTS ARE IN OUR UI
import Banner from './components/Banner.jsx';
import EditToolbar from './components/EditToolbar.jsx';
import SidebarHeading from './components/SidebarHeading.jsx';
import SidebarList from './components/PlaylistCards.jsx';
import SongCards from './components/SongCards.jsx';
import Statusbar from './components/Statusbar.jsx';

class App extends React.Component {
    constructor(props) {
        super(props);

        // THIS IS OUR TRANSACTION PROCESSING SYSTEM
        this.tps = new jsTPS();

        // THIS WILL TALK TO LOCAL STORAGE
        this.db = new DBManager();

        // GET THE SESSION DATA FROM OUR DATA MANAGER
        let loadedSessionData = this.db.queryGetSessionData();

        // SETUP THE INITIAL STATE
        this.state = {
            songToEdit: null,
            editSongIndex: null,
            listKeyPairMarkedForDeletion: null,
            currentList: null,
            sessionData: loadedSessionData,

            //  NEW STATE FOR EDIT SONG MODAL
            editSongIndex: -1,
            isEditSongModalOpen: false
        }
    }
    // Opens modal with the given song and index
    openEditSongModal = (index) => {
        const song = this.state.currentList.songs[index];
        this.setState({
            songToEdit: song,
            editSongIndex: index,
            isEditSongModalOpen: true //  this was missing in earlier version!
        });
    };

    // Closes the modal
    closeEditSongModal = () => {
        this.setState({
            songToEdit: null,
            editSongIndex: -1,
            isEditSongModalOpen: false
        });
    };

    // Applies edit (no transaction, used by EditSong_Transaction)
    editSong = (index, newSong) => {
        const list = this.state.currentList;
        list.songs[index] = { ...newSong };
        this.setStateWithUpdatedList(list);
    };
    componentDidMount() {
        document.addEventListener('keydown', this.handleKeyDown);
    }

    componentWillUnmount() {
        document.removeEventListener('keydown', this.handleKeyDown);
    }

    handleKeyDown = (event) => {
        // Windows/Linux
        const ctrlKey = event.ctrlKey;

        // Mac compatibility (optional)
        // const ctrlKey = event.ctrlKey || event.metaKey;

        if (ctrlKey && event.key === 'z') {
            event.preventDefault();
            this.undo();
        }
        else if (ctrlKey && event.key === 'y') {
            event.preventDefault();
            this.redo();
        }
    }



    // Called when Confirm is pressed, pushes to TPS
    confirmEditSong = (newSongData) => {
        const index = this.state.editSongIndex;
        const oldSongData = this.state.songToEdit;
        const transaction = new EditSong_Transaction(this, index, oldSongData, newSongData);
        this.tps.addTransaction(transaction);
        this.closeEditSongModal();
    };





    sortKeyNamePairsByName = (keyNamePairs) => {
        keyNamePairs.sort((keyPair1, keyPair2) => {
            return keyPair1.name.localeCompare(keyPair2.name);
        });
    }

    createNewList = () => {
        let newKey = this.state.sessionData.nextKey;
        let newName = "Untitled" + newKey;

        let newList = {
            key: newKey,
            name: newName,
            songs: []
        };

        let newKeyNamePair = { "key": newKey, "name": newName };
        let updatedPairs = [...this.state.sessionData.keyNamePairs, newKeyNamePair];
        this.sortKeyNamePairsByName(updatedPairs);

        this.setState(prevState => ({
            listKeyPairMarkedForDeletion: prevState.listKeyPairMarkedForDeletion,
            currentList: newList,
            sessionData: {
                nextKey: prevState.sessionData.nextKey + 1,
                counter: prevState.sessionData.counter + 1,
                keyNamePairs: updatedPairs
            }
        }), () => {
            this.db.mutationCreateList(newList);
            this.db.mutationUpdateSessionData(this.state.sessionData);
        });
    }

    deleteList = (key) => {
        let newCurrentList = null;
        if (this.state.currentList) {
            if (this.state.currentList.key !== key) {
                newCurrentList = this.state.currentList;
            }
        }

        let keyIndex = this.state.sessionData.keyNamePairs.findIndex((keyNamePair) => {
            return (keyNamePair.key === key);
        });
        let newKeyNamePairs = [...this.state.sessionData.keyNamePairs];
        if (keyIndex >= 0)
            newKeyNamePairs.splice(keyIndex, 1);

        this.setState(prevState => ({
            listKeyPairMarkedForDeletion: null,
            currentList: newCurrentList,
            sessionData: {
                nextKey: prevState.sessionData.nextKey,
                counter: prevState.sessionData.counter - 1,
                keyNamePairs: newKeyNamePairs
            }
        }), () => {
            this.db.mutationDeleteList(key);
            this.db.mutationUpdateSessionData(this.state.sessionData);
        });
    }

    deleteMarkedList = () => {
        this.deleteList(this.state.listKeyPairMarkedForDeletion.key);
        this.hideDeleteListModal();
    }

    deleteCurrentList = () => {
        if (this.state.currentList) {
            this.deleteList(this.state.currentList.key);
        }
    }

    renameList = (key, newName) => {
        let newKeyNamePairs = [...this.state.sessionData.keyNamePairs];
        for (let i = 0; i < newKeyNamePairs.length; i++) {
            let pair = newKeyNamePairs[i];
            if (pair.key === key) {
                pair.name = newName;
            }
        }
        this.sortKeyNamePairsByName(newKeyNamePairs);

        let currentList = this.state.currentList;
        if (currentList.key === key) {
            currentList.name = newName;
        }

        this.setState(prevState => ({
            listKeyPairMarkedForDeletion: null,
            sessionData: {
                nextKey: prevState.sessionData.nextKey,
                counter: prevState.sessionData.counter,
                keyNamePairs: newKeyNamePairs
            }
        }), () => {
            let list = this.db.queryGetList(key);
            list.name = newName;
            this.db.mutationUpdateList(list);
            this.db.mutationUpdateSessionData(this.state.sessionData);
        });
    }

    loadList = (key) => {
        let newCurrentList = this.db.queryGetList(key);
        this.setState(prevState => ({
            listKeyPairMarkedForDeletion: prevState.listKeyPairMarkedForDeletion,
            currentList: newCurrentList,
            sessionData: this.state.sessionData
        }), () => {
            this.tps.clearAllTransactions();
        });
    }

    closeCurrentList = () => {
        this.setState(prevState => ({
            listKeyPairMarkedForDeletion: prevState.listKeyPairMarkedForDeletion,
            currentList: null,
            sessionData: this.state.sessionData
        }), () => {
            this.tps.clearAllTransactions();
        });
    }

    setStateWithUpdatedList(list) {
        this.setState(prevState => ({
            listKeyPairMarkedForDeletion: prevState.listKeyPairMarkedForDeletion,
            currentList: list,
            sessionData: this.state.sessionData
        }), () => {
            this.db.mutationUpdateList(this.state.currentList);
        });
    }

    getPlaylistSize = () => {
        return this.state.currentList.songs.length;
    }

    moveSong(start, end) {
        let list = this.state.currentList;
        start -= 1;
        end -= 1;
        if (start < end) {
            let temp = list.songs[start];
            for (let i = start; i < end; i++) {
                list.songs[i] = list.songs[i + 1];
            }
            list.songs[end] = temp;
        }
        else if (start > end) {
            let temp = list.songs[start];
            for (let i = start; i > end; i--) {
                list.songs[i] = list.songs[i - 1];
            }
            list.songs[end] = temp;
        }
        this.setStateWithUpdatedList(list);
    }
    // This function removes a song at the given index
    removeSong = (index) => {
        let list = this.state.currentList;
        list.songs.splice(index, 1);
        this.setStateWithUpdatedList(list);
    }
    // Adds a new song to the end of the playlist
    addSong = (song) => {
        let list = this.state.currentList;
        list.songs.push(song);
        this.setStateWithUpdatedList(list);
    }
    addAddSongTransaction = () => {
        let defaultSong = {
            title: "Untitled",
            artist: "Unknown",
            year: "2000",
            youTubeId: "dQw4w9WgXcQ"
        };
        let transaction = new AddSong_Transaction(this, defaultSong);
        this.tps.processTransaction(transaction);
    }
    duplicatePlaylist = (playlistData) => {
        let newKey = this.state.sessionData.nextKey;
        let newName = playlistData.name + " (Copy)";
        let copiedList = {
            key: newKey,
            name: newName,
            songs: JSON.parse(JSON.stringify(playlistData.songs))
        };

        let newKeyNamePair = { key: newKey, name: newName };
        let updatedPairs = [...this.state.sessionData.keyNamePairs, newKeyNamePair];
        this.sortKeyNamePairsByName(updatedPairs);

        this.setState(prevState => ({
            sessionData: {
                nextKey: prevState.sessionData.nextKey + 1,
                counter: prevState.sessionData.counter + 1,
                keyNamePairs: updatedPairs
            }
        }), () => {
            this.db.mutationCreateList(copiedList);
            this.db.mutationUpdateSessionData(this.state.sessionData);
        });

        return newKey;
    };
    addDuplicatePlaylistTransaction = (keyNamePair) => {
        const fullPlaylist = this.db.queryGetList(keyNamePair.key);
        console.log("Duplicating FULL playlist:", fullPlaylist);
        let transaction = new DuplicatePlaylist_Transaction(this, fullPlaylist);
        this.tps.processTransaction(transaction);
    }




    // Add this method to App.jsx inside the App class
    addSongAt = (index, song) => {
        let list = this.state.currentList;
        list.songs.splice(index, 0, song); // insert song back into that position
        this.setStateWithUpdatedList(list);
    }

    addRemoveSongTransaction = (index) => {
        let song = this.state.currentList.songs[index];
        let transaction = new RemoveSong_Transaction(this, index, song);
        this.tps.processTransaction(transaction); //  Use processTransaction
    }




    addMoveSongTransaction = (start, end) => {
        let transaction = new MoveSong_Transaction(this, start, end);
        this.tps.processTransaction(transaction);
    }

    undo = () => {
        if (this.tps.hasTransactionToUndo()) {
            this.tps.undoTransaction();
            this.db.mutationUpdateList(this.state.currentList);
        }
    }

    redo = () => {
        if (this.tps.hasTransactionToDo()) {
            this.tps.doTransaction();
            this.db.mutationUpdateList(this.state.currentList);
        }
    }

    markListForDeletion = (keyPair) => {
        this.setState(prevState => ({
            currentList: prevState.currentList,
            listKeyPairMarkedForDeletion: keyPair,
            sessionData: prevState.sessionData
        }), () => {
            this.showDeleteListModal();
        });
    }

    showDeleteListModal() {
        let modal = document.getElementById("delete-list-modal");
        modal.classList.add("is-visible");
    }

    hideDeleteListModal() {
        let modal = document.getElementById("delete-list-modal");
        modal.classList.remove("is-visible");
    }

    //  NEW METHODS FOR EDIT SONG MODAL

    startEditSong = (index) => {
        this.setState({
            editSongIndex: index,
            isEditSongModalOpen: true
        });
    }

    confirmEditSong = (newSongData) => {
        const { currentList, editSongIndex } = this.state;
        if (!currentList || editSongIndex < 0) return;

        let updatedList = { ...currentList };
        updatedList.songs = [...updatedList.songs];
        updatedList.songs[editSongIndex] = { ...newSongData };

        this.setState({
            currentList: updatedList,
            isEditSongModalOpen: false,
            editSongIndex: -1
        }, () => {
            this.db.mutationUpdateList(this.state.currentList);
        });
    }
    duplicateSong = (index, songData) => {
        let list = this.state.currentList;
        // Insert duplicate right after original
        list.songs.splice(index + 1, 0, songData);
        this.setStateWithUpdatedList(list);
    }
    addDuplicateSongTransaction = (index) => {
        let song = this.state.currentList.songs[index];
        let transaction = new DuplicateSong_Transaction(this, index, song);
        this.tps.processTransaction(transaction);
    }



    cancelEditSong = () => {
        this.setState({
            isEditSongModalOpen: false,
            editSongIndex: -1
        });
    }

    render() {
        let canAddSong = this.state.currentList !== null;
        let canUndo = this.tps.hasTransactionToUndo();
        let canRedo = this.tps.hasTransactionToDo();
        let canClose = this.state.currentList !== null;

        return (
            <div id="root">
                <Banner />
                <SidebarHeading
                    createNewListCallback={this.createNewList}
                />
                <SidebarList
                    currentList={this.state.currentList}
                    keyNamePairs={this.state.sessionData.keyNamePairs}
                    deleteListCallback={this.markListForDeletion}
                    loadListCallback={this.loadList}
                    renameListCallback={this.renameList}
                    duplicatePlaylistCallback={this.addDuplicatePlaylistTransaction}
                />
                <EditToolbar
                    canAddSong={canAddSong}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    canClose={canClose}
                    undoCallback={this.undo}
                    redoCallback={this.redo}
                    closeCallback={this.closeCurrentList}
                    addSongCallback={this.addAddSongTransaction} // <<< ADD THIS LINE
                />
                <SongCards
                    currentList={this.state.currentList}
                    moveSongCallback={this.addMoveSongTransaction}
                    editSongCallback={this.openEditSongModal}// NEW PROP
                    removeSongCallback={this.addRemoveSongTransaction}//remove song prop
                    duplicateSongCallback={this.addDuplicateSongTransaction}
                />
                <Statusbar currentList={this.state.currentList} />
                <DeleteListModal
                    listKeyPair={this.state.listKeyPairMarkedForDeletion}
                    hideDeleteListModalCallback={this.hideDeleteListModal}
                    deleteListCallback={this.deleteMarkedList}
                />

                {/*  CONDITIONAL RENDERING OF EDIT SONG MODAL */}
                {this.state.isEditSongModalOpen && this.state.songToEdit && (
                    <EditSongModal
                        song={this.state.songToEdit}
                        onConfirm={this.confirmEditSong}
                        onCancel={this.cancelEditSong}
                    />
                )}
            </div>
        );
    }
}

export default App;
