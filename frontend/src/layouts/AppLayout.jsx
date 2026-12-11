import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export default function AppLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('auth_user') || 'null');
  const role = user?.role;

  // Redirect to login if token is expired/invalid
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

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

    }

    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    navigate('/login');
  }

  return (
    <div className="dashboard-layout">
      <aside>
        <div className="brand">FixNear</div>
        <nav>
          <Link className={location.pathname === '/dashboard' ? 'active' : ''} to="/dashboard">Dashboard</Link>
          {role === 'client' && (
            <Link className={location.pathname === '/sites' ? 'active' : ''} to="/sites">Sites</Link>
          )}
          {role === 'client' && (
            <Link className={location.pathname === '/intervention' ? 'active' : ''} to="/intervention">Intervention</Link>
          )}
          {role === 'technician' && (
            <Link className={location.pathname === '/work' ? 'active' : ''} to="/work">Work</Link>
          )}
        </nav>
        <button className="logout-button" onClick={logout}>Logout</button>
      </aside>

      <main>
        <header>
          <div>
            <h1>Welcome, {user?.name}</h1>
            <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '4px 0 0' }}>
              {role === 'admin' ? 'Administrator' : role === 'technician' ? 'Technician' : 'Client'}
            </p>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
