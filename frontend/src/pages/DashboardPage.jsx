import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import TechnicianDashboard from './TechnicianDashboard';
import { updateTechnicianLocation } from '../services/locationService';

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
  if (status === 'done') return 'client-status completed';
  if (status === 'in_progresse') return 'client-status progress';
  if (status === 'assigned') return 'client-status assigned';
  return 'client-status waiting';
}

function ClientDashboard({ user }) {
  const [interventions, setInterventions] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const headers = { Authorization: `Bearer ${token}` };

    async function loadClientOverview() {
      try {
        const [interventionResponse, siteResponse] = await Promise.all([
          fetch(API_URL, { headers }),
          fetch(SITES_URL, { headers })
        ]);

        if (interventionResponse.status === 401 || siteResponse.status === 401) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_user');
          window.location.href = '/login';
          return;
        }

        if (!interventionResponse.ok || !siteResponse.ok) {
          throw new Error('Unable to load your dashboard information.');
        }

        const [interventionData, siteData] = await Promise.all([
          interventionResponse.json(),
          siteResponse.json()
        ]);

        setInterventions(interventionData.interventions || []);
        setSites(siteData.sites || []);
      } catch (err) {
        setError(err.message || 'Something went wrong while loading your dashboard.');
      } finally {
        setLoading(false);
      }
    }

    loadClientOverview();
  }, []);

  const completedCount = interventions.filter(item => item.status === 'done').length;
  const activeCount = interventions.length - completedCount;
  const recentInterventions = [...interventions]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);

  return (
    <div className="client-dashboard">
      <section className="client-welcome">
        <div>
          <p className="client-eyebrow">CLIENT SPACE</p>
          <h2>Manage your maintenance, simply.</h2>
          <p>Keep your sites organised, report a problem and keep track of every report from one place.</p>
        </div>
        <div className="client-welcome-actions">
          <Link className="client-primary-action" to="/intervention">Report a problem</Link>
          <Link className="client-secondary-action" to="/sites">View my locations</Link>
        </div>
      </section>

      <section className="client-section">
        <div className="client-section-heading">
          <div>
            <p className="client-eyebrow">OVERVIEW</p>
            <h2>Your overview</h2>
          </div>
          <span>Updated when you open the dashboard</span>
        </div>
        <div className="client-overview-grid">
          <article className="client-overview-card"><span>My locations</span><strong>{loading ? '—' : sites.length}</strong><small>Locations saved</small></article>
          <article className="client-overview-card"><span>Total reported problems</span><strong>{loading ? '—' : interventions.length}</strong><small>Problems you have reported</small></article>
          <article className="client-overview-card"><span>Being handled / waiting</span><strong>{loading ? '—' : activeCount}</strong><small>Problems still being handled</small></article>
          <article className="client-overview-card"><span>Resolved</span><strong>{loading ? '—' : completedCount}</strong><small>Problems taken care of</small></article>
        </div>
      </section>

      <section className="client-section">
        <div className="client-section-heading">
          <div>
            <p className="client-eyebrow">FOLLOW-UP</p>
            <h2>Recent reports</h2>
          </div>
          <Link className="client-text-link" to="/intervention">View all reports</Link>
        </div>

        {error && <div className="client-dashboard-error" role="alert">{error}</div>}
        {loading ? (
          <div className="client-dashboard-state">Loading your latest activity...</div>
        ) : recentInterventions.length === 0 ? (
          <div className="client-dashboard-state">
            <strong>No reports yet</strong>
            <p>When you report a problem, it will appear here so you can follow its progress.</p>
            <Link className="client-primary-action" to="/intervention">Report your first problem</Link>
          </div>
        ) : (
          <div className="client-recent-list">
            {recentInterventions.map(intervention => (
              <article className="client-recent-item" key={intervention._id}>
                <div className="client-recent-main">
                  <span>{intervention.site?.name || 'Location not available'}</span>
                  <h3>{intervention.title}</h3>
                  <p>{intervention.createdAt ? new Date(intervention.createdAt).toLocaleDateString() : 'Date unavailable'}</p>
                </div>
                <span className={getStatusClass(intervention.status)}>{getStatusLabel(intervention.status)}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="client-section">
        <div className="client-section-heading">
          <div><p className="client-eyebrow">GET STARTED</p><h2>Your services</h2></div>
          <span>Everything you need in one place</span>
        </div>
        <div className="client-action-grid">
          <Link className="client-action-card" to="/sites">
            <span className="client-card-number">01</span>
            <div><h3>Manage my locations</h3><p>Add and manage the places where your equipment is located.</p></div>
            <span className="client-card-link">View locations <span aria-hidden="true">→</span></span>
          </Link>
          <Link className="client-action-card client-action-card-featured" to="/intervention">
            <span className="client-card-number">02</span>
            <div><h3>Report a problem</h3><p>Tell us what happened, choose the location and send your report to our team.</p></div>
            <span className="client-card-link">Send a report <span aria-hidden="true">→</span></span>
          </Link>
        </div>
      </section>

      <section className="client-account-panel">
        <div><p className="client-eyebrow">YOUR ACCOUNT</p><h2>Account information</h2><p className="client-account-description">Your personal details used to access FixNear.</p></div>
        <div className="client-account-details">
          <div><span>Full name</span><strong>{user?.name || 'Not provided'}</strong></div>
          <div><span>Email address</span><strong>{user?.email || 'Not provided'}</strong></div>
          <div><span>Account type</span><strong>Client</strong></div>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  const user = JSON.parse(localStorage.getItem('auth_user') || 'null');
  const [interventions, setInterventions] = useState([]);
  const [message, setMessage] = useState('');
  const [loadingNearby, setLoadingNearby] = useState(true);

  async function loadNearbyInterventions() {
    const token = localStorage.getItem('auth_token');

    try {
      setLoadingNearby(true);
      setMessage('');

      await updateTechnicianLocation();

      const response = await fetch(`${API_URL}?status=notAssigned`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Unable to load nearby interventions');

      setInterventions((data.interventions || []).map(item => ({
        ...item,
        _id: String(item._id)
      })));
    } catch (error) {
      setMessage(error.message || 'Unable to update your location.');
      setInterventions([]);
    } finally {
      setLoadingNearby(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'technician') loadNearbyInterventions();
  }, []);

  async function takeIntervention(id) {
    const token = localStorage.getItem('auth_token');
    try {
      const response = await fetch(`${API_URL}/${id}/take`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        window.location.href = '/login';
        return;
      }
      if (!response.ok) throw new Error(data.message || 'Unable to take intervention');
      setMessage('Intervention taken successfully');
      await loadNearbyInterventions();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <AppLayout>
      {user?.role === 'client' ? <ClientDashboard user={user} /> : (
        <>
          <section className="account-card">
            <p>Role</p><strong>{user?.role === 'admin' ? 'Administrator' : user?.role === 'technician' ? 'Technician' : 'Client'}</strong>
            <p>Email</p><strong>{user?.email}</strong>
            <p>Name</p><strong>{user?.name}</strong>
          </section>
          {user?.role === 'technician' && (
            <section className="site-list-card" style={{ marginTop: '20px' }}>
              <div className="site-list-header">
                <h2>Nearby interventions</h2>
                <button type="button" onClick={loadNearbyInterventions} disabled={loadingNearby}>
                  {loadingNearby ? 'Updating location...' : 'Refresh nearby jobs'}
                </button>
              </div>
              <p>Showing up to five open interventions within 50 km of your current location.</p>
              {message && <div className={message.includes('success') ? 'success-message' : 'auth-error'} role="status">{message}</div>}
              {loadingNearby ? (
                <p className="site-empty">Getting your location and finding nearby interventions...</p>
              ) : interventions.length === 0 ? (
                <p className="site-empty">No open interventions found near your current location.</p>
              ) : interventions.map(intervention => (
                <article key={intervention._id}>
                  <div className="site-field"><span>Title</span><strong>{intervention.title}</strong></div>
                  <div className="site-field"><span>Site</span><strong>{intervention.site?.name || 'Unknown site'}</strong></div>
                  <div className="site-field"><span>Address</span><strong>{intervention.site?.address || 'Unknown address'}</strong></div>
                  <div className="site-field"><span>Description</span><strong>{intervention.description}</strong></div>
                  <div className="site-field"><span>Distance</span><strong>{Number(intervention.distanceKm || 0).toFixed(1)} km away</strong></div>
                  <div className="site-actions"><button type="button" onClick={() => takeIntervention(intervention._id)}>Take it</button></div>
                </article>
              ))}
            </section>
          )}
          {user?.role === 'technician' && <TechnicianDashboard />}
        </>
      )}
    </AppLayout>
  );
}
