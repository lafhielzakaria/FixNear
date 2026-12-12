import { useState } from 'react';

const API_URL = 'http://localhost:3000/api/interventions';

export default function NoteForm({ intervention, onNoteAdded }) {
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (!note.trim()) return;

    const token = localStorage.getItem('auth_token');
    try {
      const response = await fetch(`${API_URL}/${intervention._id}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ note: note.trim() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to add note');
      setNote('');
      if (onNoteAdded) onNoteAdded(data.intervention);
      setMessage('Note added successfully');
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      setMessage(err.message);
      setTimeout(() => setMessage(''), 6000);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="site-form" style={{ marginTop: '12px' }}>
      {message && <div className={message.includes('success') ? 'success-message' : 'auth-error'}>{message}</div>}
      <label>
        Add a note
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          rows={3}
          style={{ minHeight: '80px', padding: '11px 12px', resize: 'vertical' }}
        />
      </label>
      <button className="auth-button" type="submit" style={{ marginTop: 0, width: 'auto', padding: '0 24px' }}>
        Submit note
      </button>
    </form>
  );
}