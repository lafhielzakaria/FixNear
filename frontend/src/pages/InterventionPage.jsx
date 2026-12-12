import { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';

const API_URL = 'http://localhost:3000/api/interventions';
const SITES_URL = 'http://localhost:3000/api/sites';

function getStatusLabel(status) {
  const labels = {
    notAssigned: 'Waiting for technician',
    assigned: 'Assigned',
    in_progresse: 'In progress',
    done: 'Completed'
  };
  return labels[status] || status || 'Unknown';
}

function getStatusClass(status) {
  if (status === 'done') return 'intervention-status completed';
  if (status === 'in_progresse') return 'intervention-status progress';
  if (status === 'assigned') return 'intervention-status assigned';
  return 'intervention-status waiting';
}

export default function InterventionPage() {
  const [form, setForm] = useState({ title: '', description: '', site: '' });
  const [sites, setSites] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [editingId, setEditingId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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
      setSites((data.sites || []).map(site => ({ ...site, _id: String(site._id) })));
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
      setInterventions((data.interventions || []).map(item => ({ ...item, _id: String(item._id) })));
    }
  }

  useEffect(() => {
    fetchSites();
    fetchInterventions();
  }, []);

  function handleChange(field, value) {
    setForm(previous => ({ ...previous, [field]: value }));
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
      const response = await fetch(isEditing ? `${API_URL}/${editingId}` : API_URL, {
        method: isEditing ? 'PATCH' : 'POST',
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

      setMessage(isEditing ? 'Intervention updated successfully.' : 'Intervention created successfully.');
      setMessageType('success');
      resetForm();
      await fetchInterventions();
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    }
  }

  function startEditing(intervention) {
    setEditingId(intervention._id);
    setForm({
      title: intervention.title || '',
      description: intervention.description || '',
      site: intervention.site?._id || intervention.site || ''
    });
    setMessage('You are editing this intervention.');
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

      setMessage('Intervention deleted successfully.');
      setMessageType('success');
      if (editingId === id) resetForm();
      setDeleteTargetId(null);
      await fetchInterventions();
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
      setDeleteTargetId(null);
    }
  }

  const completedCount = interventions.filter(item => item.status === 'done').length;
  const activeCount = interventions.filter(item => item.status !== 'done').length;
  const filteredInterventions = interventions.filter(item => {
    const siteName = item.site?.name || '';
    const matchesSearch = `${item.title || ''} ${siteName} ${item.description || ''}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AppLayout>
      <main className="interventions-page">
        <section className="interventions-hero">
          <div>
            <p className="interventions-eyebrow">CLIENT WORKSPACE</p>
            <h1>Interventions</h1>
            <p className="interventions-intro">Report a technical issue, follow its progress, and keep your sites running smoothly.</p>
          </div>
          <div className="interventions-hero-note">
            <span>YOUR REQUESTS</span>
            <strong>{interventions.length}</strong>
            <small>Interventions recorded</small>
          </div>
        </section>

        <section className="intervention-stats">
          <article className="intervention-stat">
            <span>Total requests</span>
            <strong>{interventions.length}</strong>
            <small>All your reported issues</small>
          </article>
          <article className="intervention-stat">
            <span>Active requests</span>
            <strong>{activeCount}</strong>
            <small>Waiting or being handled</small>
          </article>
          <article className="intervention-stat">
            <span>Completed</span>
            <strong>{completedCount}</strong>
            <small>Successfully resolved</small>
          </article>
        </section>

        <div className="interventions-content">
          <section className="intervention-form-panel">
            <div className="intervention-panel-heading">
              <div>
                <p className="interventions-eyebrow">{editingId ? 'EDIT REQUEST' : 'NEW REQUEST'}</p>
                <h2>{editingId ? 'Update intervention' : 'Report a problem'}</h2>
              </div>
              <span className="intervention-step">{editingId ? 'EDIT' : '01'}</span>
            </div>

            {message && (
              <div className={messageType === 'success' ? 'success-message' : 'auth-error'} role="status">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="intervention-form">
              <label>
                Intervention title
                <input
                  type="text"
                  value={form.title}
                  onChange={event => handleChange('title', event.target.value)}
                  placeholder="Example: Air conditioning failure"
                  minLength={2}
                  maxLength={150}
                  required
                />
              </label>

              <label>
                Concerned site
                <select
                  value={form.site}
                  onChange={event => handleChange('site', event.target.value)}
                  required
                  disabled={Boolean(editingId)}
                >
                  <option value="">Choose a site</option>
                  {sites.map(site => (
                    <option key={site._id} value={site._id}>
                      {site.name} — {site.address}
                    </option>
                  ))}
                </select>
                {editingId
                  ? <small className="intervention-field-hint">The site cannot be changed after the request is created.</small>
                  : sites.length === 0 && <small className="intervention-field-hint">Create a site before reporting an intervention.</small>}
              </label>

              <label>
                Describe the problem
                <textarea
                  value={form.description}
                  onChange={event => handleChange('description', event.target.value)}
                  placeholder="Explain what happened and include any useful details..."
                  minLength={10}
                  maxLength={500}
                  rows={5}
                  required
                />
                <small className="intervention-field-hint">{form.description.length}/500 characters</small>
              </label>

              <div className="intervention-form-actions">
                {editingId && (
                  <button className="intervention-secondary-button" type="button" onClick={resetForm}>
                    Cancel
                  </button>
                )}
                <button className="intervention-primary-button" type="submit" disabled={!sites.length}>
                  {editingId ? 'Save changes' : 'Submit intervention'}
                </button>
              </div>
            </form>
          </section>

          <section className="intervention-list-panel">
            <div className="intervention-list-heading">
              <div>
                <p className="interventions-eyebrow">FOLLOW-UP</p>
                <h2>My interventions</h2>
                <p>Track the status of every request you have submitted.</p>
              </div>
              <span className="intervention-count">{filteredInterventions.length} shown</span>
            </div>

            <div className="intervention-filters">
              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search by title or site..."
                aria-label="Search interventions"
              />
              <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter by status">
                <option value="all">All statuses</option>
                <option value="notAssigned">Waiting for technician</option>
                <option value="assigned">Assigned</option>
                <option value="in_progresse">In progress</option>
                <option value="done">Completed</option>
              </select>
            </div>

            {filteredInterventions.length === 0 ? (
              <div className="intervention-empty-state">
                <strong>{interventions.length ? 'No matching interventions' : 'No interventions yet'}</strong>
                <p>{interventions.length ? 'Try another search or status filter.' : 'Your submitted requests will appear here. Start by reporting your first problem.'}</p>
              </div>
            ) : (
              <div className="client-intervention-list">
                {filteredInterventions.map(intervention => (
                  <article className="client-intervention-card" key={intervention._id}>
                    <div className="client-intervention-card-top">
                      <span className="client-intervention-site">{intervention.site?.name || 'Unknown site'}</span>
                      <span className={getStatusClass(intervention.status)}>{getStatusLabel(intervention.status)}</span>
                    </div>
                    <h3>{intervention.title}</h3>
                    <p className="client-intervention-description">{intervention.description}</p>
                    <div className="client-intervention-card-footer">
                      <span>{intervention.createdAt ? new Date(intervention.createdAt).toLocaleDateString() : 'Date unavailable'}</span>
                      {intervention.status !== 'done' && (
                        <div className="client-intervention-actions">
                          <button type="button" onClick={() => startEditing(intervention)}>Edit</button>
                          <button type="button" className="client-delete-action" onClick={() => setDeleteTargetId(intervention._id)}>Delete</button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {deleteTargetId && (
        <div className="intervention-modal-backdrop" role="presentation">
          <section className="intervention-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-intervention-title">
            <p className="interventions-eyebrow">CONFIRM ACTION</p>
            <h2 id="delete-intervention-title">Delete this intervention?</h2>
            <p>This request will be permanently removed. This action cannot be undone.</p>
            <div className="intervention-form-actions">
              <button className="intervention-secondary-button" type="button" onClick={() => setDeleteTargetId(null)}>Keep request</button>
              <button className="intervention-danger-button" type="button" onClick={() => deleteIntervention(deleteTargetId)}>Delete request</button>
            </div>
          </section>
        </div>
      )}
    </AppLayout>
  );
}
