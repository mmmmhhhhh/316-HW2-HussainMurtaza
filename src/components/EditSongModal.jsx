import React, { useState } from 'react';
import './EditSongModal.css'; // Make sure you have this

export default function EditSongModal({ song, onConfirm, onCancel }) {
    const [title, setTitle] = useState(song.title);
    const [artist, setArtist] = useState(song.artist);
    const [year, setYear] = useState(song.year);
    const [youTubeId, setYouTubeId] = useState(song.youTubeId);

    const handleConfirm = () => {
        onConfirm({
            title,
            artist,
            year,
            youTubeId
        });
    };

    return (
        <div className="edit-song-modal-overlay">
            <div className="edit-song-modal">
                <h2>Edit Song</h2>
                <div className="edit-song-field">
                    <label>Title:</label>
                    <input value={title} onChange={e => setTitle(e.target.value)} />
                </div>
                <div className="edit-song-field">
                    <label>Artist:</label>
                    <input value={artist} onChange={e => setArtist(e.target.value)} />
                </div>
                <div className="edit-song-field">
                    <label>Year:</label>
                    <input value={year} onChange={e => setYear(e.target.value)} />
                </div>
                <div className="edit-song-field">
                    <label>YouTube ID:</label>
                    <input value={youTubeId} onChange={e => setYouTubeId(e.target.value)} />
                </div>
                <div className="edit-song-buttons">
                    <button onClick={handleConfirm}>Confirm</button>
                    <button onClick={onCancel}>Cancel</button>
                </div>
            </div>
        </div>
    );
}
