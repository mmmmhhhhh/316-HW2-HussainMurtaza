export default class DuplicateSong_Transaction {
    constructor(app, index, songData) {
        this.app = app;
        this.index = index;
        // Make a deep copy of songData (so modifications don’t leak)
        this.songCopy = JSON.parse(JSON.stringify(songData));
    }

    executeDo() {
        // Insert duplicate immediately *after* the original
        this.app.duplicateSong(this.index, this.songCopy);
        this.app.db.mutationUpdateList(this.app.state.currentList); // Update DB after duplication
    }

    executeUndo() {
        // Remove the duplicate at index + 1
        this.app.removeSong(this.index + 1);
    }
}
