// src/transactions/RemoveSong_Transaction.js
export default class RemoveSong_Transaction {
    constructor(app, index, songData) {
        this.app = app;
        this.index = index;
        this.song = songData; // store original song for undo
    }

    executeDo() {
        this.app.removeSong(this.index);
        this.app.db.mutationUpdateList(this.app.state.currentList); // Update DB after removal
    }

    executeUndo() {
        this.app.addSongAt(this.index, this.song);
    }
}
