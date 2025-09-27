import React from "react";

export default class SongCard extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isDragging: false,
            draggedTo: false
        };
    }

    handleDragStart = (event) => {
        event.dataTransfer.setData("song", event.target.id);
        this.setState({ isDragging: true });
    }

    handleDragOver = (event) => {
        event.preventDefault();
        this.setState({ draggedTo: true });
    }

    handleDragEnter = (event) => {
        event.preventDefault();
        this.setState({ draggedTo: true });
    }

    handleDragLeave = (event) => {
        event.preventDefault();
        this.setState({ draggedTo: false });
    }

    handleDrop = (event) => {
        event.preventDefault();
        let targetId = event.target.id.split("-")[1];
        let sourceId = event.dataTransfer.getData("song").split("-")[1];

        this.setState({ isDragging: false, draggedTo: false });

        this.props.moveCallback(sourceId, targetId);
    }

    getItemNum = () => {
        return this.props.id.substring("song-card-".length);
    }

    render() {
        const { song } = this.props;
        let num = this.getItemNum();
        let itemClass = this.state.draggedTo ? "song-card-dragged-to" : "song-card";

        return (
            <div
                id={'song-' + num}
                className={itemClass}
                onDragStart={this.handleDragStart}
                onDragOver={this.handleDragOver}
                onDragEnter={this.handleDragEnter}
                onDragLeave={this.handleDragLeave}
                onDrop={this.handleDrop}
                draggable="true"
                onDoubleClick={() => this.props.editSongCallback(num - 1)}
            >
                <span>
                    <a
                        href={`https://www.youtube.com/watch?v=${song.youTubeId}`}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {song.title}
                    </a> by {song.artist} ({song.year})
                </span>

                {/* 🗑️ DELETE BUTTON */}
                <button
                    className="song-delete-button"
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent double click or drag interference
                        this.props.removeSongCallback(num - 1);
                    }}
                    title="Delete Song"
                >
                    🗑️
                </button>

                <button
                    className="song-duplicate-button"
                    onClick={(e) => {
                        e.stopPropagation();
                        this.props.duplicateSongCallback(num - 1);
                    }}
                    title="Duplicate Song"//duplicate button
                >
                    📄
                </button>

            </div>
        );
    }
}
