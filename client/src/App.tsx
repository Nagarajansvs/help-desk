import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Tickets from './pages/Tickets';

export default function App() {
  const { user } = useAuth();
  const home = user?.role === 'admin' ? '/dashboard' : '/tickets';

  return (
    <>
      <Navbar />
      <main className="container py-4">
        <Routes>
          {/* Anyone can open these */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Login needed */}
          <Route element={<ProtectedRoute />}>
            <Route path="/tickets" element={<Tickets />} />
          </Route>

          {/* Admin only */}
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>

          {/* Any other address goes to the home page */}
          <Route path="*" element={<Navigate to={home} replace />} />
        </Routes>
      </main>
    </>
  );
}
