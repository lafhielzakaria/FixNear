import { useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import NoteForm from '../components/NoteForm';
import NoteList from '../components/NoteList';

const API_URL = 'http://localhost:3000/api/interventions';

export default function InterventionWorkPage({ interventions, setInterventions }) {
  const [message, setMessage] = useState('');

  async function toggleStart(id, currentStatus) {
    const token = localStorage.getItem('auth_token');
    const newStatus = currentStatus === 'assigned' ? 'in_progresse' : 'done';
    try {
      const response = await fetch(`${API_URL}/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update status');
      setInterventions(prev => prev.map(i => i._id === id ? { ...i, status: newStatus } : i));
      setMessage(newStatus === 'in_progresse' ? 'Intervention started' : 'Intervention ended');
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      setMessage(err.message);
      setTimeout(() => setMessage(''), 6000);
    }
  }

  async function refreshInterventions() {
    const token = localStorage.getItem('auth_token');
    const user = JSON.parse(localStorage.getItem('auth_user') || 'null');
    if (!user?.id) return;
    const response = await fetch(`${API_URL}?technicianId=${user.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (response.ok) {
      const data = await response.json();
      setInterventions((data.interventions || []).map(i => ({
        ...i,
        _id: String(i._id),
        notes: (i.notes || []).map(n => typeof n === 'object' && n !== null ? { ...n, _id: String(n._id) } : n)
      })));
    }
  }

  function handleNoteAdded() {
    refreshInterventions();
  }

  function handleNoteChanged() {
    refreshInterventions();
  }

  return (
    <AppLayout>
      <section className="site-list-card">
        <h2>My Work</h2>
        {message && <div className={message.includes('success') || message.includes('started') || message.includes('ended') ? 'success-message' : 'auth-error'}>{message}</div>}
        {interventions.filter(i => i.status !== 'done').length === 0 ? (
          <p className="site-empty">No interventions assigned yet.</p>
        ) : (
          interventions.filter(i => i.status !== 'done').map(intervention => (
            <article key={intervention._id}>
              <div className="site-field">
                <span>Title</span>
                <strong>{intervention.title}</strong>
              </div>
              <div className="site-field">
                <span>Site</span>
                <strong>{intervention.site?.name || 'Unknown site'}</strong>
              </div>
              <div className="site-field">
                <span>Address</span>
                <strong>{intervention.site?.address || 'Unknown address'}</strong>
              </div>
              <div className="site-field">
                <span>Description</span>
                <strong>{intervention.description}</strong>
              </div>
              <div className="site-field">
                <span>Status</span>
                <strong>{intervention.status}</strong>
              </div>
              <div className="site-actions">
                <button type="button" onClick={() => toggleStart(intervention._id, intervention.status)}>
                  {intervention.status === 'in_progresse' ? 'End' : 'Start'}
                </button>
              </div>
              {intervention.status === 'in_progresse' && (
                <div style={{ marginTop: '12px' }}>
                  <NoteForm
                    intervention={intervention}
                    onNoteAdded={handleNoteAdded}
                  />

                  <NoteList
                    intervention={intervention}
                    onNoteChanged={handleNoteChanged}
                  />
                </div>
              )}
            </article>
          ))
        )}
      </section>
    </AppLayout>
  );
}