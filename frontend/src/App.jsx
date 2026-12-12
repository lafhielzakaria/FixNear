import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TechnicianDashboard from './pages/TechnicianDashboard';
import AppLayout from './layouts/AppLayout';
import './App.css';

function ProtectedRoute() {
  const token = localStorage.getItem('auth_token');
  const user = JSON.parse(localStorage.getItem('auth_user') || 'null');

  if (!token || !user) return <Navigate to="/login" replace />;

  return (
    <AppLayout>
      {user.role === 'technician' ? <TechnicianDashboard /> : (
        <section className="welcome-panel">
          <p className="section-eyebrow">CLIENT SPACE</p>
          <h1>Welcome back, {user.name}</h1>
          <p>Your FixNear workspace is ready.</p>
        </section>
      )}
    </AppLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<ProtectedRoute />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
