import { useEffect, useMemo, useState } from 'react';
import InterventionCard from '../components/InterventionCard';

const apiUrl = 'http://localhost:3000/api';

function getStatusLabel(status) {
  const labels = {
    notAssigned: 'Available',
    assigned: 'Assigned',
    in_progresse: 'In progress',
    done: 'Completed'
  };

  return labels[status] || status;
}

export default function TechnicianDashboard() {
  const [interventions, setInterventions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadInterventions() {
    const token = localStorage.getItem('auth_token');

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${apiUrl}/interventions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Unable to load interventions');

      setInterventions(data.interventions || []);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load interventions');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInterventions();
  }, []);

  const filteredInterventions = useMemo(() => {
    if (filter === 'all') return interventions;
    return interventions.filter(item => item.status === filter);
  }, [interventions, filter]);

  const counts = useMemo(() => ({
    total: interventions.length,
    active: interventions.filter(item => ['assigned', 'in_progresse'].includes(item.status)).length,
    completed: interventions.filter(item => item.status === 'done').length
  }), [interventions]);

  return (
    <div className="technician-dashboard">
      <header className="dashboard-header">
        <div>
          <p className="section-eyebrow">TECHNICIAN WORKSPACE</p>
          <h1>My interventions</h1>
          <p className="page-description">Track your assignments and review every step of your work.</p>
        </div>
        <button className="refresh-button" onClick={loadInterventions} disabled={loading}>
          Refresh records
        </button>
      </header>

      <section className="summary-grid">
        <article className="summary-card">
          <span className="summary-label">All records</span>
          <strong>{counts.total}</strong>
          <span className="summary-footnote">Assigned to your account</span>
        </article>
        <article className="summary-card">
          <span className="summary-label">In progress</span>
          <strong>{counts.active}</strong>
          <span className="summary-footnote">Currently being handled</span>
        </article>
        <article className="summary-card">
          <span className="summary-label">Completed</span>
          <strong>{counts.completed}</strong>
          <span className="summary-footnote">Successfully closed records</span>
        </article>
      </section>

      <section className="records-section">
        <div className="records-heading">
          <div>
            <p className="section-eyebrow">YOUR ACTIVITY</p>
            <h2>Intervention history</h2>
            <p className="page-description">A chronological record of each intervention and its status changes.</p>
          </div>
          <label className="filter-control">
            <span>Filter records</span>
            <select value={filter} onChange={event => setFilter(event.target.value)}>
              <option value="all">All records</option>
              <option value="assigned">Assigned</option>
              <option value="in_progresse">In progress</option>
              <option value="done">Completed</option>
            </select>
          </label>
        </div>

        {loading && <div className="state-panel">Loading your intervention records...</div>}
        {!loading && error && <div className="state-panel state-error">{error}</div>}
        {!loading && !error && filteredInterventions.length === 0 && (
          <div className="state-panel">
            <h3>No intervention records yet</h3>
            <p>When an intervention is assigned to you, its complete activity history will appear here.</p>
          </div>
        )}
        {!loading && !error && filteredInterventions.length > 0 && (
          <div className="intervention-list">
            {filteredInterventions.map(intervention => (
              <InterventionCard
                key={intervention._id}
                intervention={intervention}
                statusLabel={getStatusLabel(intervention.status)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
