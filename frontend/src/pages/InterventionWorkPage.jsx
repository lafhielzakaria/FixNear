import { useMemo, useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import NoteForm from '../components/NoteForm';
import NoteList from '../components/NoteList';

const API_URL = 'http://localhost:3000/api/interventions';

function getStatusLabel(status) {
  return status === 'in_progresse' ? 'In progress' : 'Assigned';
}

export default function InterventionWorkPage({ interventions, setInterventions }) {
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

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

      setInterventions(previous => previous.map(item =>
        item._id === id ? { ...item, status: newStatus } : item
      ));
      setMessage(newStatus === 'in_progresse'
        ? 'Work started. You can now add progress notes.'
        : 'Intervention marked as completed.');
      setMessageType('success');
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    }
  }

  async function refreshInterventions() {
    const token = localStorage.getItem('auth_token');
    const user = JSON.parse(localStorage.getItem('auth_user') || 'null');
    if (!user?.id) return;

    const response = await fetch(`${API_URL}?technicianId=${user.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) return;

    const data = await response.json();
    setInterventions((data.interventions || []).map(item => ({
      ...item,
      _id: String(item._id),
      notes: (item.notes || []).map(note =>
        typeof note === 'object' && note !== null ? { ...note, _id: String(note._id) } : note
      )
    })));
  }

  const activeInterventions = interventions.filter(item => item.status !== 'done');
  const inProgressCount = activeInterventions.filter(item => item.status === 'in_progresse').length;
  const assignedCount = activeInterventions.filter(item => item.status === 'assigned').length;
  const completedCount = interventions.filter(item => item.status === 'done').length;

  const visibleInterventions = useMemo(() => {
    if (filter === 'all') return activeInterventions;
    return activeInterventions.filter(item => item.status === filter);
  }, [interventions, filter]);

  function toggleDetails(id) {
    setExpandedId(current => current === id ? null : id);
  }

  return (
    <AppLayout>
      <main className="technician-work-page">
        <section className="technician-work-hero">
          <div>
            <p className="technician-work-eyebrow">TECHNICIAN WORKSPACE</p>
            <h1>Intervention handling</h1>
            <p>Manage your assigned jobs, record progress, and close completed interventions.</p>
          </div>
          <div className="technician-work-total">
            <span>MY ASSIGNED JOBS</span>
            <strong>{interventions.length}</strong>
            <small>All recorded assignments</small>
          </div>
        </section>

        {message && (
          <div className={messageType === 'success' ? 'technician-work-success' : 'technician-work-error'} role="status">
            {message}
            <button type="button" onClick={() => setMessage('')}>Dismiss</button>
          </div>
        )}

        <section className="technician-work-stats">
          <article>
            <span>Assigned</span>
            <strong>{assignedCount}</strong>
            <small>Ready to be started</small>
          </article>
          <article>
            <span>In progress</span>
            <strong>{inProgressCount}</strong>
            <small>Currently being handled</small>
          </article>
          <article>
            <span>Completed</span>
            <strong>{completedCount}</strong>
            <small>Finished interventions</small>
          </article>
        </section>

        <section className="technician-jobs-section">
          <div className="technician-jobs-heading">
            <div>
              <p className="technician-work-eyebrow">YOUR TASKS</p>
              <h2>Active interventions</h2>
              <p>Open a job to review its details and add work notes.</p>
            </div>
            <label className="technician-filter">
              <span>Show</span>
              <select value={filter} onChange={event => setFilter(event.target.value)}>
                <option value="all">All active</option>
                <option value="assigned">Assigned</option>
                <option value="in_progresse">In progress</option>
              </select>
            </label>
          </div>

          {visibleInterventions.length === 0 ? (
            <div className="technician-work-empty">
              <span className="technician-empty-kicker">NOTHING TO HANDLE</span>
              <h3>{activeInterventions.length ? 'No jobs match this filter' : 'You are all caught up'}</h3>
              <p>{activeInterventions.length
                ? 'Choose another status filter to see your active interventions.'
                : 'New interventions assigned to you will appear here.'}</p>
            </div>
          ) : (
            <div className="technician-job-list">
              {visibleInterventions.map(intervention => {
                const isInProgress = intervention.status === 'in_progresse';
                const isExpanded = expandedId === intervention._id;

                return (
                  <article className="technician-job-card" key={intervention._id}>
                    <div className="technician-job-topline">
                      <span>JOB #{intervention._id.slice(-6).toUpperCase()}</span>
                      <span className={isInProgress ? 'technician-job-status progress' : 'technician-job-status assigned'}>
                        {getStatusLabel(intervention.status)}
                      </span>
                    </div>

                    <div className="technician-job-main">
                      <div className="technician-job-info">
                        <h3>{intervention.title}</h3>
                        <p>{intervention.description}</p>
                        <div className="technician-job-meta">
                          <span>{intervention.site?.name || 'Site not specified'}</span>
                          <span>{intervention.site?.address || 'Address unavailable'}</span>
                        </div>
                      </div>
                      <div className="technician-job-actions">
                        <button className="technician-details-button" type="button" onClick={() => toggleDetails(intervention._id)}>
                          {isExpanded ? 'Hide details' : 'View details'}
                        </button>
                        <button className={isInProgress ? 'technician-finish-button' : 'technician-start-button'} type="button" onClick={() => toggleStart(intervention._id, intervention.status)}>
                          {isInProgress ? 'Complete job' : 'Start job'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="technician-job-details">
                        <div className="technician-job-detail-heading">
                          <div>
                            <span>WORK LOG</span>
                            <h4>Notes and updates</h4>
                          </div>
                          <small>{isInProgress ? 'Add updates while work is in progress' : 'Start this job to add progress notes'}</small>
                        </div>
                        {isInProgress ? (
                          <>
                            <NoteForm intervention={intervention} onNoteAdded={refreshInterventions} />
                            <NoteList intervention={intervention} onNoteChanged={refreshInterventions} />
                          </>
                        ) : (
                          <p className="technician-notes-locked">Progress notes become available after you start this intervention.</p>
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
