import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import OfficerDashboard from './pages/OfficerDashboard';
import WorkerPortal from './pages/WorkerPortal';
import KabadiwalaPortal from './pages/KabadiwalaPortal';
import AdminPanel from './pages/AdminPanel';
import DemoDashboard from './pages/DemoDashboard';
import NotFound from './pages/NotFound';

// Protected Route wrapper
function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/dashboard/${user.role}`} replace />;
  return children;
}

function AppRoutes() {
  const { user, logout } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/demo" element={<DemoDashboard />} />
      <Route path="/login" element={<Login />} />

      <Route path="/dashboard/officer" element={
        <Protected role="officer"><OfficerDashboard user={user} onLogout={logout} /></Protected>
      } />
      <Route path="/dashboard/worker" element={
        <Protected role="worker"><WorkerPortal user={user} onLogout={logout} /></Protected>
      } />
      <Route path="/dashboard/kabadiwala" element={
        <Protected role="kabadiwala"><KabadiwalaPortal user={user} onLogout={logout} /></Protected>
      } />
      <Route path="/dashboard/admin" element={
        <Protected role="admin"><AdminPanel user={user} onLogout={logout} /></Protected>
      } />

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
