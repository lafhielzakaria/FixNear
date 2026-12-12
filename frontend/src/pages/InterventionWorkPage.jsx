import { useMemo, useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import NoteForm from '../components/NoteForm';
import NoteList from '../components/NoteList';

const API_URL = 'http://localhost:3000/api/interventions';

function getStatusLabel(status) {
  if (status === 'in_progresse') return 'In progress';
  if (status === 'done') return 'Completed';
  return 'Assigned';
}

export default function InterventionWorkPage({ interventions, setInterventions }) {
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [filter, setFilter] = useState('active');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  async function refreshInterventions() {
    const token = localStorage.getItem('auth_token');
    const user = JSON.parse(localStorage.getItem('auth_user') || 'null');
    if (!user?.id) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?technicianId=${user.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to refresh your work');

      setInterventions((data.interventions || []).map(item => ({
        ...item,
        _id: String(item._id),
        notes: (item.notes || []).map(note =>
          typeof note === 'object' && note !== null ? { ...note, _id: String(note._id) } : note
        )
      })));
      setMessage('');
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(intervention) {
    const token = localStorage.getItem('auth_token');
    const newStatus = intervention.status === 'assigned' ? 'in_progresse' : 'done';

    setUpdatingId(intervention._id);
    try {
      const response = await fetch(`${API_URL}/${intervention._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update this job');

      setInterventions(previous => previous.map(item =>
        item._id === intervention._id ? { ...item, status: newStatus } : item
      ));
      setMessage(newStatus === 'in_progresse'
        ? 'Job started. You can now add progress notes.'
        : 'Job successfully marked as completed.');
      setMessageType('success');
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    } finally {
      setUpdatingId(null);
    }
  }

  const counts = {
    assigned: interventions.filter(item => item.status === 'assigned').length,
    inProgress: interventions.filter(item => item.status === 'in_progresse').length,
    completed: interventions.filter(item => item.status === 'done').length
  };

  const visibleInterventions = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return interventions.filter(item => {
      const matchesStatus = filter === 'active'
        ? item.status !== 'done'
        : filter === 'all'
          ? true
          : item.status === filter;

      const searchableText = [
        item.title,
        item.description,
        item.site?.name,
        item.site?.address
      ].filter(Boolean).join(' ').toLowerCase();

      return matchesStatus && (!normalizedSearch || searchableText.includes(normalizedSearch));
    });
  }, [interventions, filter, search]);

  function toggleDetails(id) {
    setExpandedId(current => current === id ? null : id);
  }

  return (
    <AppLayout>
      <main className="technician-work-page">
        <section className="technician-work-hero">
          <div className="technician-work-intro">
            <p className="technician-work-eyebrow">TECHNICIAN WORKSPACE</p>
            <h1>My work</h1>
            <p>Stay on top of your assigned jobs, track progress, and keep every update in one place.</p>
          </div>
          <button className="technician-refresh-button" type="button" onClick={refreshInterventions} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh work'}
          </button>
        </section>

        {message && (
          <div className={messageType === 'success' ? 'technician-work-alert success' : 'technician-work-alert error'} role="status">
            <span>{message}</span>
            <button type="button" onClick={() => setMessage('')}>Dismiss</button>
          </div>
        )}

        <section className="technician-work-stats" aria-label="Work summary">
          <article className="technician-work-stat">
            <span className="technician-stat-label">Assigned</span>
            <strong>{counts.assigned}</strong>
            <small>Waiting to be started</small>
          </article>
          <article className="technician-work-stat active">
            <span className="technician-stat-label">In progress</span>
            <strong>{counts.inProgress}</strong>
            <small>Currently being handled</small>
          </article>
          <article className="technician-work-stat completed">
            <span className="technician-stat-label">Completed</span>
            <strong>{counts.completed}</strong>
            <small>Successfully finished</small>
          </article>
        </section>

        <section className="technician-work-board">
          <div className="technician-work-board-heading">
            <div>
              <p className="technician-work-eyebrow">YOUR ASSIGNMENTS</p>
              <h2>Work list</h2>
              <p>Find a job, review its details, and update its progress.</p>
            </div>
            <span className="technician-work-count">{visibleInterventions.length} {visibleInterventions.length === 1 ? 'job' : 'jobs'}</span>
          </div>

          <div className="technician-work-toolbar">
            <label className="technician-work-search">
              <span>Search jobs</span>
              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search by title, site, or address"
              />
            </label>
            <label className="technician-work-filter">
              <span>Filter by status</span>
              <select value={filter} onChange={event => setFilter(event.target.value)}>
                <option value="active">All active jobs</option>
                <option value="assigned">Assigned</option>
                <option value="in_progresse">In progress</option>
                <option value="done">Completed</option>
                <option value="all">All jobs</option>
              </select>
            </label>
          </div>

          {visibleInterventions.length === 0 ? (
            <div className="technician-work-empty">
              <span className="technician-empty-label">NO MATCHING JOBS</span>
              <h3>{search || filter !== 'active' ? 'No jobs found' : 'You are all caught up'}</h3>
              <p>{search || filter !== 'active'
                ? 'Try another search term or choose a different status filter.'
                : 'New jobs assigned to you will appear here.'}</p>
              {(search || filter !== 'active') && (
                <button type="button" onClick={() => { setSearch(''); setFilter('active'); }}>
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="technician-work-list">
              {visibleInterventions.map(intervention => {
                const isInProgress = intervention.status === 'in_progresse';
                const isCompleted = intervention.status === 'done';
                const isExpanded = expandedId === intervention._id;
                const isUpdating = updatingId === intervention._id;

                return (
                  <article className="technician-work-card" key={intervention._id}>
                    <div className="technician-work-card-top">
                      <span className="technician-work-reference">JOB #{intervention._id.slice(-6).toUpperCase()}</span>
                      <span className={`technician-work-status ${isCompleted ? 'done' : isInProgress ? 'progress' : 'assigned'}`}>
                        {getStatusLabel(intervention.status)}
                      </span>
                    </div>

                    <div className="technician-work-card-body">
                      <div className="technician-work-card-content">
                        <h3>{intervention.title}</h3>
                        <p>{intervention.description || 'No description provided.'}</p>
                        <div className="technician-work-location">
                          <div>
                            <span>Site</span>
                            <strong>{intervention.site?.name || 'Site not specified'}</strong>
                          </div>
                          <div>
                            <span>Address</span>
                            <strong>{intervention.site?.address || 'Address unavailable'}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="technician-work-card-actions">
                        <button className="technician-work-secondary" type="button" onClick={() => toggleDetails(intervention._id)}>
                          {isExpanded ? 'Hide details' : 'View details'}
                        </button>
                        {!isCompleted && (
                          <button
                            className={isInProgress ? 'technician-work-complete' : 'technician-work-start'}
                            type="button"
                            onClick={() => updateStatus(intervention)}
                            disabled={isUpdating}
                          >
                            {isUpdating ? 'Updating...' : isInProgress ? 'Complete job' : 'Start job'}
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="technician-work-log">
                        <div className="technician-work-log-heading">
                          <div>
                            <span>JOB ACTIVITY</span>
                            <h4>Notes and updates</h4>
                          </div>
                          <small>{isCompleted ? 'Completed job record' : isInProgress ? 'Add updates while handling this job' : 'Start this job to add progress notes'}</small>
                        </div>
                        {isInProgress && (
                          <NoteForm intervention={intervention} onNoteAdded={refreshInterventions} />
                        )}
                        <NoteList intervention={intervention} onNoteChanged={refreshInterventions} />
                        {!isInProgress && !isCompleted && (
                          <p className="technician-work-log-hint">The work log will be available once you start this job.</p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </AppLayout>
  );
}
