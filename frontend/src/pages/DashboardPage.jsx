import { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import TechnicianDashboard from './TechnicianDashboard';

const API_URL = 'http://localhost:3000/api/interventions';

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
                <div className="site-actions">
                  <button type="button" onClick={() => takeIntervention(intervention._id)}>Take it</button>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {user?.role === 'technician' && <TechnicianDashboard />}
    </AppLayout>
  );
}