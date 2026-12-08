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
      // Local logout should still work when the server is unavailable.
    }

    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    navigate('/login');
  }

  return (
    <div className="dashboard-layout">
      <aside>
        <div className="brand">FixNear</div>
        <nav><button className="active">My account</button></nav>
        <button className="logout-button" onClick={logout}>Logout</button>
      </aside>

      <main>
        <header>
          <div>
            <p className="auth-kicker">AUTHENTICATION</p>
            <h1>Welcome, {user?.name}</h1>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
