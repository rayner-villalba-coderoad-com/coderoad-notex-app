import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Pencil, Trash2 } from "lucide-react";
import './App.css'
import { getNotes, createNote, deleteNote, updateNote } from './api';
import { LoadingOverlay } from './LoadingOverlay';

interface Note {
  id: string;
  title: string;
  description: string;
  createdAt: { _seconds: number; _nanoseconds: number };
};

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState<string>('');
  const [id, setId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  
  const getAllNotes = async() => {
    try {
      const response = await getNotes();
      if (response) {
        setNotes(response);
      }
      
    } catch (error) {
      console.error("Error fetching notes:", error);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchNotes = async () => {
      try {
        setLoading(true);
        const response = await getNotes();
        if (!cancelled && response) {
          setNotes(response);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching notes:", error);
        setLoading(false);
      }
    };

    void fetchNotes();

    return () => {
      cancelled = true;
    };
  }, []);


  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title || !description) return;

    try {
      setLoading(true);
      if (isEditing) {
        await updateNote(id, { title, description });
        // Handle update logic here if needed
        setIsEditing(false);
      } else {
        // We do NOT send the date. The backend generates it.
        await createNote({ title, description });     
      }

      // Clear form and refresh list
      setTitle('');
      setDescription('');
      await getAllNotes();
      setLoading(false);
    } catch (error) {
      console.error("Error creating note:", error);
      setLoading(false);
    }
  }

  // Helper to format the ISO date string
  const formatDate = (isoString: { _seconds: number; _nanoseconds: number }) => {
    const date = new Date(isoString._seconds * 1000 + isoString._nanoseconds / 1000000);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const onEdit = (note: Note) => {
    setId(note.id);
    setTitle(note.title);
    setDescription(note.description);
    setIsEditing(true);
  };

  const onDelete = (noteId: string) => {
    setLoading(true);
    // delete note
    deleteNote(noteId).then(async () => {
      // Refresh notes list after deletion
      await getAllNotes();
      setLoading(false);
    }).catch((error) => {
      console.error("Error deleting note:", error);
      setLoading(false);
    });
  };

  return (
    <div className="container">
      <h1>CodeRoad Notex App</h1>

      {/* Input Form */}
      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Note Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Note Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
          />
          <button type="submit">{isEditing ? "Update Note" : "Add Note"}</button>
        </form>
      </div>

      <div className="notes-grid">
        {notes.map((note) => (
          <div key={note.id} className="note-card">
            <div className="note-header">
              <div className="note-content">
                <h3>{note.title}</h3>
                <p>{note.description}</p>
                <small className="date-badge">
                  Created: {formatDate(note.createdAt)}
                </small>
              </div>
              <div className="actions">
                <button className="icon-btn edit-btn" onClick={() => onEdit(note)}>
                  <Pencil size={18} />
                </button>

                <button
                  className="icon-btn delete-btn"
                  onClick={() => onDelete(note.id)} >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {loading && <LoadingOverlay />}
    </div>
  );
}

export default App
