import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
const baseUrl = 'http://localhost:3000/api/auth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to register');

      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to register');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-form-wrap">
        <p className="auth-kicker">NEW ACCOUNT</p>
        <h1>Register</h1>
        <p className="auth-subtitle">Create your FixNear account.</p>

        <form onSubmit={submit}>
          <label>
            Full name
            <input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
          </label>

          <label>
            Email
            <input type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} />
          </label>

          <label>
            Password
            <input type="password" minLength="6" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })}  />
          </label>

          <label>
            Role
            <select value={form.role} onChange={event => setForm({ ...form, role: event.target.value })}>
              <option value="client">Client</option>
              <option value="technician">Technician</option>
            </select>
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-button" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-link">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
