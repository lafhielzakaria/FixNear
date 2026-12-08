import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AppLayout from './layouts/AppLayout';
import './App.css';

function ProtectedRoute() {
  const token = localStorage.getItem('auth_token');
  const user = localStorage.getItem('auth_user');
  return token && user ? <DashboardPage /> : <Navigate to="/login" replace />;
}

function DashboardPage() {
  const user = JSON.parse(localStorage.getItem('auth_user') || 'null');

  return (
    <AppLayout>
      <section className="account-card">
        <p>Role</p>
        <strong>{user?.role === 'technician' ? 'Technician' : 'Client'}</strong>
        <p>Email</p>
        <strong>{user?.email}</strong>
      </section>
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
