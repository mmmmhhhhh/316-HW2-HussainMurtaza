export default class AddSong_Transaction {
    constructor(app, song) {
        this.app = app;
        this.song = song;
        this.index = app.getPlaylistSize(); // Add at the end
    }

    executeDo() {
        this.app.addSong(this.song);
    }

    executeUndo() {
        this.app.removeSong(this.index);
    }
}
