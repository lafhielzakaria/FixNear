import { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';

const API_URL = 'http://localhost:3000/api/interventions';
const SITES_URL = 'http://localhost:3000/api/sites';

export default function InterventionPage() {
  const [form, setForm] = useState({ title: '', description: '', site: '' });
  const [sites, setSites] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [editingId, setEditingId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const token = localStorage.getItem('auth_token');

  async function fetchSites() {
    const response = await fetch(SITES_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
      return;
    }
    if (response.ok) {
      const data = await response.json();
      setSites((data.sites || []).map(s => ({ ...s, _id: String(s._id) })));
    }
  }

  async function fetchInterventions() {
    const response = await fetch(API_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
      return;
    }
    if (response.ok) {
      const data = await response.json();
      setInterventions((data.interventions || []).map(i => ({ ...i, _id: String(i._id) })));
    }
  }

  useEffect(() => {
    fetchSites();
    fetchInterventions();
  }, []);

  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function resetForm() {
    setForm({ title: '', description: '', site: '' });
    setEditingId(null);
    setMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    try {
      const isEditing = Boolean(editingId);
      const url = isEditing ? `${API_URL}/${editingId}` : API_URL;
      const method = isEditing ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          site: form.site
        })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to save intervention');
      
      setMessage(isEditing ? 'Intervention updated successfully' : 'Intervention created successfully');
      setMessageType('success');
      resetForm();
      await fetchInterventions();
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      setMessage(err.message);
      setMessageType('error');
      setTimeout(() => setMessage(''), 6000);
    }
  }

  function startEditing(intervention) {
    setEditingId(intervention._id);
    setForm({
      title: intervention.title,
      description: intervention.description,
      site: intervention.site?._id || intervention.site || ''
    });
    setMessage('Editing intervention');
    setMessageType('success');
  }

  async function deleteIntervention(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to delete intervention');
      
      setMessage('Intervention deleted successfully');
      setMessageType('success');
      if (editingId === id) resetForm();
      setDeleteTargetId(null);
      await fetchInterventions();
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      setMessage(err.message);
      setMessageType('error');
      setDeleteTargetId(null);
    }
  }

  return (
    <AppLayout>
      <div style={{ maxWidth: '600px' }}>
        <section className="site-form-card">
          <p className="auth-kicker">{editingId ? 'UPDATE INTERVENTION' : 'NEW INTERVENTION'}</p>
          <h2>{editingId ? 'Edit intervention' : 'Create intervention'}</h2>

          {message && (
            <div className={messageType === 'success' ? 'success-message' : 'auth-error'}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="site-form">
            <label>
              Title
              <input
                value={form.title}
                onChange={e => handleChange('title', e.target.value)}
                minLength={2}
                maxLength={150}
              />
            </label>

            <label>
              Site
              <select
                value={form.site}
                onChange={e => handleChange('site', e.target.value)}
              >
                <option value="">Select a site</option>
                {sites.map(site => (
                  <option key={site._id} value={site._id}>
                    {site.name} - {site.address}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Description
              <textarea
                value={form.description}
                onChange={e => handleChange('description', e.target.value)}
                minLength={10}
                maxLength={500}
                rows={4}
              />
            </label>

            <div className="site-actions">
              {editingId && (
                <button type="button" onClick={resetForm}>
                  Cancel
                </button>
              )}
              <button className="auth-button" type="submit" style={{ marginTop: 0, width: 'auto', padding: '0 24px' }}>
                {editingId ? 'Update intervention' : 'Create intervention'}
              </button>
            </div>
          </form>
        </section>

        <section className="site-list-card" style={{ marginTop: '20px' }}>
          <h2>My interventions</h2>
          {interventions.length === 0 ? (
            <p className="site-empty">No interventions created yet.</p>
          ) : (
            interventions.map(intervention => (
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
                  <span>Status</span>
                  <strong>{intervention.status}</strong>
                </div>
                {intervention.status !== 'done' && (
                  <div className="site-actions">
                    <button type="button" onClick={() => startEditing(intervention)}>Edit</button>
                    <button type="button" className="delete-button" onClick={() => setDeleteTargetId(intervention._id)}>Delete</button>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </div>

      {deleteTargetId && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '14px',
            padding: '24px',
            maxWidth: '400px',
            width: '90%',
            boxShadow: '0 24px 70px rgba(28, 39, 56, 0.2)'
          }}>
            <h3 style={{ margin: '0 0 8px' }}>Delete intervention</h3>
            <p style={{ color: 'var(--muted)', fontSize: '14px', margin: '0 0 20px' }}>
              Are you sure you want to delete this intervention? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: '7px',
                  background: 'white',
                  color: '#111827',
                  padding: '7px 16px',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteIntervention(deleteTargetId)}
                style={{
                  border: 'none',
                  borderRadius: '7px',
                  background: '#b42318',
                  color: 'white',
                  padding: '7px 16px',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}