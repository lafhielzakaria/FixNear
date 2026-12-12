import { useNavigate } from 'react-router-dom';

export default function AppLayout({ children }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('auth_user') || 'null');

  async function logout() {
    const token = localStorage.getItem('auth_token');

    try {
      await fetch('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({})
      });
    } catch {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      navigate('/login');
      return;
    }

    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    navigate('/login');
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <a className="brand" href="/dashboard">FixNear</a>
        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>
          <a className="sidebar-link active" href="/dashboard">
            {user?.role === 'technician' ? 'My interventions' : 'Overview'}
          </a>
        </div>
        <div className="sidebar-user">
          <span className="user-avatar">{user?.name?.slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role === 'technician' ? 'Technician' : 'Client'}</span>
          </div>
        </div>
        <button className="logout-button" onClick={logout}>Sign out</button>
      </aside>
      <main className="dashboard-main">{children}</main>
    </div>
  );
}
