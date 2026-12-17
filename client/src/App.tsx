import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import NewTicket from './pages/NewTicket';
import Register from './pages/Register';
import TicketDetail from './pages/TicketDetail';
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

          {/* Anyone logged in. Users get their own tickets, admins get all tickets. */}
          <Route element={<ProtectedRoute />}>
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
          </Route>

          {/* Users only */}
          <Route element={<ProtectedRoute role="user" />}>
            <Route path="/tickets/new" element={<NewTicket />} />
          </Route>

          {/* Admins only */}
          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>

          {/* Any other address goes to the home page */}
          <Route path="*" element={<Navigate to={home} replace />} />
        </Routes>
      </main>
    </>
  );
}
