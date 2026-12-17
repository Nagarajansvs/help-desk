import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types/user';

// Wraps pages that need a login and, if "role" is given, a certain role.
// This only controls what the browser shows. The server does the real check.
export default function ProtectedRoute({ role }: { role?: User['role'] }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // Remember the page, so we can come back to it after login
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/" replace />; // "/" opens the right home page for each role
  }
  return <Outlet />;
}
