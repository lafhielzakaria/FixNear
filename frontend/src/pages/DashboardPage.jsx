import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import TechnicianDashboard from './TechnicianDashboard';

const API_URL = 'http://localhost:3000/api/interventions';

function ClientDashboard({ user }) {
  return (
    <div className="client-dashboard">
      <section className="client-welcome">
        <div>
          <p className="client-eyebrow">CLIENT SPACE</p>
          <h2>Manage your maintenance, simply.</h2>
          <p>Keep your sites organised, report a problem and follow every intervention from one place.</p>
        </div>
        <div className="client-welcome-actions">
          <Link className="client-primary-action" to="/intervention">Report a problem</Link>
          <Link className="client-secondary-action" to="/sites">View my sites</Link>
        </div>
      </section>

      <section className="client-section">
        <div className="client-section-heading">
          <div>
            <p className="client-eyebrow">GET STARTED</p>
            <h2>Your workspace</h2>
          </div>
          <span>Everything you need in one place</span>
        </div>

        <div className="client-action-grid">
          <Link className="client-action-card" to="/sites">
            <span className="client-card-number">01</span>
            <div>
              <h3>Manage your sites</h3>
              <p>Add and organise the locations where your equipment is installed.</p>
            </div>
            <span className="client-card-link">Open sites <span aria-hidden="true">→</span></span>
          </Link>

          <Link className="client-action-card client-action-card-featured" to="/intervention">
            <span className="client-card-number">02</span>
            <div>
              <h3>Report an intervention</h3>
              <p>Describe an issue, select its site and send a request to the technical team.</p>
            </div>
            <span className="client-card-link">Create request <span aria-hidden="true">→</span></span>
          </Link>
        </div>
      </section>

      <section className="client-account-panel">
        <div>
          <p className="client-eyebrow">YOUR ACCOUNT</p>
          <h2>Account information</h2>
          <p className="client-account-description">Your personal details used to access FixNear.</p>
        </div>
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

  useEffect(() => {
    if (user?.role !== 'technician') return;

    async function fetchInterventions() {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_URL}?status=notAssigned`, {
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
    fetchInterventions();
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
      setTimeout(() => setMessage(''), 6000);
      const refreshResponse = await fetch(`${API_URL}?status=notAssigned`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        setInterventions((refreshData.interventions || []).map(i => ({ ...i, _id: String(i._id) })));
      }
    } catch (err) {
      setMessage(err.message);
      setTimeout(() => setMessage(''), 6000);
    }
  }

  return (
    <AppLayout>
      {user?.role === 'client' ? (
        <ClientDashboard user={user} />
      ) : (
        <>
          <section className="account-card">
            <p>Role</p>
            <strong>{user?.role === 'admin' ? 'Administrator' : user?.role === 'technician' ? 'Technician' : 'Client'}</strong>
            <p>Email</p>
            <strong>{user?.email}</strong>
            <p>Name</p>
            <strong>{user?.name}</strong>
          </section>

          {user?.role === 'technician' && (
            <section className="site-list-card" style={{ marginTop: '20px' }}>
              <h2>Available interventions</h2>
              {message && <div className={message.includes('success') ? 'success-message' : 'auth-error'}>{message}</div>}
              {interventions.length === 0 ? (
                <p className="site-empty">No interventions available.</p>
              ) : (
                interventions.map(intervention => (
                  <article key={intervention._id}>
                    <div className="site-field"><span>Title</span><strong>{intervention.title}</strong></div>
                    <div className="site-field"><span>Site</span><strong>{intervention.site?.name || 'Unknown site'}</strong></div>
                    <div className="site-field"><span>Address</span><strong>{intervention.site?.address || 'Unknown address'}</strong></div>
                    <div className="site-field"><span>Description</span><strong>{intervention.description}</strong></div>
                    <div className="site-actions"><button type="button" onClick={() => takeIntervention(intervention._id)}>Take it</button></div>
                  </article>
                ))
              )}
            </section>
          )}

          {user?.role === 'technician' && <TechnicianDashboard />}
        </>
      )}
    </AppLayout>
  );
}
