// transactions/EditSong_Transaction.js
export default class EditSong_Transaction {
    constructor(app, index, oldSongData, newSongData) {
        this.app = app;
        this.index = index;
        this.oldSong = oldSongData;
        this.newSong = newSongData;
    }

    executeDo() {
        this.app.editSong(this.index, this.newSong);
    }

    executeUndo() {
        this.app.editSong(this.index, this.oldSong);
    }
}
