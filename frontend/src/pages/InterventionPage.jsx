import { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';

const API_URL = 'http://localhost:3000/api/reports';
const SITES_URL = 'http://localhost:3000/api/sites';

function getStatusLabel(status) {
  const labels = {
    notTeam member assigned: 'Waiting for our team',
    assigned: 'Team member assigned',
    in_progresse: 'Being handled',
    done: 'Resolved'
  };
  return labels[status] || status || 'Unknown';
}

function getStatusClass(status) {
  if (status === 'done') return 'problem report-status completed';
  if (status === 'in_progresse') return 'problem report-status progress';
  if (status === 'assigned') return 'problem report-status assigned';
  return 'problem report-status waiting';
}

export default function Problem reportPage() {
  const [form, setForm] = useState({ title: '', description: '', site: '' });
  const [sites, setSites] = useState([]);
  const [reports, setMaintenance requests] = useState([]);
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

  async function fetchMaintenance requests() {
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
      setMaintenance requests((data.reports || []).map(item => ({ ...item, _id: String(item._id) })));
    }
  }

  useEffect(() => {
    fetchSites();
    fetchMaintenance requests();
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
      if (!response.ok) throw new Error(data.message || 'We couldn't save your report. Please try again.');

      setMessage(isEditing ? 'Problem report updated successfully.' : 'Problem report created successfully.');
      setMessageType('success');
      resetForm();
      await fetchMaintenance requests();
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    }
  }

  function startEditing(problem report) {
    setEditingId(problem report._id);
    setForm({
      title: problem report.title || '',
      description: problem report.description || '',
      site: problem report.site?._id || problem report.site || ''
    });
    setMessage('You are editing this problem report.');
    setMessageType('success');
  }

  async function deleteProblem report(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'We couldn't delete your report. Please try again.');

      setMessage('Problem report deleted successfully.');
      setMessageType('success');
      if (editingId === id) resetForm();
      setDeleteTargetId(null);
      await fetchMaintenance requests();
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
      setDeleteTargetId(null);
    }
  }

  const completedCount = reports.filter(item => item.status === 'done').length;
  const activeCount = reports.filter(item => item.status !== 'done').length;
  const filteredMaintenance requests = reports.filter(item => {
    const siteName = item.site?.name || '';
    const matchesSearch = `${item.title || ''} ${siteName} ${item.description || ''}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AppLayout>
      <main className="reports-page">
        <section className="reports-hero">
          <div>
            <p className="reports-eyebrow">YOUR ACCOUNT</p>
            <h1>Maintenance requests</h1>
            <p className="reports-intro">Report a technical issue, follow its progress, and keep your sites running smoothly.</p>
          </div>
          <div className="reports-hero-note">
            <span>YOUR REPORTS</span>
            <strong>{reports.length}</strong>
            <small>Maintenance requests recorded</small>
          </div>
        </section>

        <section className="problem report-stats">
          <article className="problem report-stat">
            <span>Total reports</span>
            <strong>{reports.length}</strong>
            <small>All the problems you reported</small>
          </article>
          <article className="problem report-stat">
            <span>Still being handled</span>
            <strong>{activeCount}</strong>
            <small>Waiting or currently being handled</small>
          </article>
          <article className="problem report-stat">
            <span>Resolved</span>
            <strong>{completedCount}</strong>
            <small>Problems taken care of</small>
          </article>
        </section>

        <div className="reports-content">
          <section className="problem report-form-panel">
            <div className="problem report-panel-heading">
              <div>
                <p className="reports-eyebrow">{editingId ? 'EDIT REPORT' : 'NEW REPORT'}</p>
                <h2>{editingId ? 'Update your report' : 'Report a problem'}</h2>
              </div>
              <span className="problem report-step">{editingId ? 'EDIT' : '01'}</span>
            </div>

            {message && (
              <div className={messageType === 'success' ? 'success-message' : 'auth-error'} role="status">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="problem report-form">
              <label>
                Problem report title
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
                Location
                <select
                  value={form.site}
                  onChange={event => handleChange('site', event.target.value)}
                  required
                  disabled={Boolean(editingId)}
                >
                  <option value="">Choose a location</option>
                  {sites.map(site => (
                    <option key={site._id} value={site._id}>
                      {site.name} — {site.address}
                    </option>
                  ))}
                </select>
                {editingId
                  ? <small className="problem report-field-hint">The location cannot be changed after sending your report.</small>
                  : sites.length === 0 && <small className="problem report-field-hint">Create a site before reporting an problem report.</small>}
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
                <small className="problem report-field-hint">{form.description.length}/500 characters</small>
              </label>

              <div className="problem report-form-actions">
                {editingId && (
                  <button className="problem report-secondary-button" type="button" onClick={resetForm}>
                    Cancel
                  </button>
                )}
                <button className="problem report-primary-button" type="submit" disabled={!sites.length}>
                  {editingId ? 'Save changes' : 'Send report'}
                </button>
              </div>
            </form>
          </section>

          <section className="problem report-list-panel">
            <div className="problem report-list-heading">
              <div>
                <p className="reports-eyebrow">FOLLOW-UP</p>
                <h2>My reports</h2>
                <p>See the latest update on every problem you have reported.</p>
              </div>
              <span className="problem report-count">{filteredMaintenance requests.length} shown</span>
            </div>

            <div className="problem report-filters">
              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search by title or site..."
                aria-label="Search reports"
              />
              <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter by status">
                <option value="all">All updates</option>
                <option value="notTeam member assigned">Waiting for our team</option>
                <option value="assigned">Team member assigned</option>
                <option value="in_progresse">Being handled</option>
                <option value="done">Resolved</option>
              </select>
            </div>

            {filteredMaintenance requests.length === 0 ? (
              <div className="problem report-empty-state">
                <strong>{reports.length ? 'No reports found' : 'No reports yet'}</strong>
                <p>{reports.length ? 'Try another search or status filter.' : 'Your submitted requests will appear here. Start by reporting your first problem.'}</p>
              </div>
            ) : (
              <div className="client-problem report-list">
                {filteredMaintenance requests.map(problem report => (
                  <article className="client-problem report-card" key={problem report._id}>
                    <div className="client-problem report-card-top">
                      <span className="client-problem report-site">{problem report.site?.name || 'Unknown site'}</span>
                      <span className={getStatusClass(problem report.status)}>{getStatusLabel(problem report.status)}</span>
                    </div>
                    <h3>{problem report.title}</h3>
                    <p className="client-problem report-description">{problem report.description}</p>
                    <div className="client-problem report-card-footer">
                      <span>{problem report.createdAt ? new Date(problem report.createdAt).toLocaleDateString() : 'Date unavailable'}</span>
                      {problem report.status !== 'done' && (
                        <div className="client-problem report-actions">
                          <button type="button" onClick={() => startEditing(problem report)}>Edit</button>
                          <button type="button" className="client-delete-action" onClick={() => setDeleteTargetId(problem report._id)}>Delete</button>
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
        <div className="problem report-modal-backdrop" role="presentation">
          <section className="problem report-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-problem report-title">
            <p className="reports-eyebrow">CONFIRM ACTION</p>
            <h2 id="delete-problem report-title">Delete this report?</h2>
            <p>This report will be permanently deleted. This action cannot be undone.</p>
            <div className="problem report-form-actions">
              <button className="problem report-secondary-button" type="button" onClick={() => setDeleteTargetId(null)}>Keep report</button>
              <button className="problem report-danger-button" type="button" onClick={() => deleteProblem report(deleteTargetId)}>Delete request</button>
            </div>
          </section>
        </div>
      )}
    </AppLayout>
  );
}
