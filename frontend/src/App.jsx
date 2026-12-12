import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useState, useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SitePage from './pages/SitePage';
import InterventionPage from './pages/InterventionPage';
import InterventionWorkPage from './pages/InterventionWorkPage';
import './App.css';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('auth_token');
  const user = localStorage.getItem('auth_user');
  return token && user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const [interventions, setInterventions] = useState([]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('auth_user') || 'null');
    if (user?.role !== 'technician') return;

    const token = localStorage.getItem('auth_token');
    if (!token) return;

    fetch(`http://localhost:3000/api/interventions?technicianId=${user.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setInterventions((data.interventions || []).map(i => ({
          ...i,
          _id: String(i._id),
          notes: (i.notes || []).map(n => typeof n === 'object' && n !== null ? { ...n, _id: String(n._id) } : n)
        })));
      })
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/intervention" element={<ProtectedRoute><InterventionPage /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/sites" element={<ProtectedRoute><SitePage /></ProtectedRoute>} />
        <Route path="/work" element={<ProtectedRoute><InterventionWorkPage interventions={interventions} setInterventions={setInterventions} /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
