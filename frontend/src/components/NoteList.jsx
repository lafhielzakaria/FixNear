import { useState } from 'react';

const API_URL = 'http://localhost:3000/api/interventions';

export default function NoteList({ intervention, onNoteChanged }) {
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editText, setEditText] = useState('');
  const [message, setMessage] = useState('');

  async function deleteNote(noteId) {
    const token = localStorage.getItem('auth_token');
    try {
      const response = await fetch(`${API_URL}/${intervention._id}/notes/${noteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to delete note');
      if (onNoteChanged) onNoteChanged(data.intervention);
      setMessage('Note deleted successfully');
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      setMessage(err.message);
      setTimeout(() => setMessage(''), 6000);
    }
  }

  async function saveEdit(noteId) {
    if (!editText.trim()) return;
    const token = localStorage.getItem('auth_token');
    try {
      const response = await fetch(`${API_URL}/${intervention._id}/notes/${noteId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: editText.trim() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to edit note');
      if (onNoteChanged) onNoteChanged(data.intervention);
      setEditingNoteId(null);
      setEditText('');
      setMessage('Note updated successfully');
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      setMessage(err.message);
      setTimeout(() => setMessage(''), 6000);
    }
  }

  async function clearAllNotes() {
    const token = localStorage.getItem('auth_token');
    try {
      const response = await fetch(`${API_URL}/${intervention._id}/notes`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to clear notes');
      if (onNoteChanged) onNoteChanged(data.intervention);
      setMessage('Notes cleared successfully');
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      setMessage(err.message);
      setTimeout(() => setMessage(''), 6000);
    }
  }

  const notes = intervention?.notes || [];

  if (notes.length === 0) {
    return <p className="site-empty">No notes yet.</p>;
  }

  return (
    <div style={{ marginTop: '12px' }}>
      {message && <div className={message.includes('success') ? 'success-message' : 'auth-error'}>{message}</div>}
      <h4 style={{ margin: '0 0 8px' }}>Notes</h4>
      {notes.length > 0 && (
        <div className="site-actions" style={{ marginBottom: '8px' }}>
          <button type="button" className="delete-button" onClick={clearAllNotes}>Clear all notes</button>
        </div>
      )}
      {notes.map((note, index) => {
        const noteId = typeof note === 'object' ? (note._id ? String(note._id) : index) : index;
        const noteText = typeof note === 'object' ? note.text : note;
        return (
        <div key={noteId} style={{
          border: '1px solid var(--line)',
          borderRadius: '8px',
          padding: '10px 12px',
          marginBottom: '8px',
          background: '#f8fafc',
          fontSize: '14px'
        }}>
          {editingNoteId === noteId ? (
            <div>
              <textarea
                value={editText}
                onChange={e => setEditText(e.target.value)}
                rows={2}
                style={{ width: '100%', minHeight: '60px', padding: '8px', resize: 'vertical', border: '1px solid var(--line)', borderRadius: '6px' }}
              />
              <div className="site-actions" style={{ marginTop: '8px' }}>
                <button type="button" onClick={() => saveEdit(noteId)}>Save</button>
                <button type="button" onClick={() => { setEditingNoteId(null); setEditText(''); }}>Cancel</button>
              </div>
            </div>
          ) : (
            <div>
              <p style={{ margin: '0 0 8px' }}>{noteText}</p>
              {typeof note === 'object' && note._id && (
                <div className="site-actions">
                  <button type="button" onClick={() => { setEditingNoteId(noteId); setEditText(noteText); }}>Edit</button>
                  <button type="button" className="delete-button" onClick={() => deleteNote(noteId)}>Delete</button>
                </div>
              )}
            </div>
          )}
        </div>
        );
      })}
    </div>
  );
}