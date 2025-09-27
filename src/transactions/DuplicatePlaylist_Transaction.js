export default class DuplicatePlaylist_Transaction {
    constructor(app, playlistData) {
        this.app = app;
        this.originalPlaylist = JSON.parse(JSON.stringify(playlistData)); // deep copy
        this.newKey = null;
    }

    executeDo() {
        this.newKey = this.app.duplicatePlaylist(this.originalPlaylist);
    }

    executeUndo() {
        this.app.deleteList(this.newKey);
    }
}
