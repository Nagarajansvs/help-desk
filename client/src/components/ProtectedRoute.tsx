import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wraps pages that need a login. With adminOnly, it also needs the admin role.
// This only controls what the browser shows. The server does the real check.
export default function ProtectedRoute({ adminOnly = false }: { adminOnly?: boolean }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // Remember the page, so we can come back to it after login
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/tickets" replace />;
  }
  return <Outlet />;
}
