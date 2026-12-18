import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar navbar-expand bg-body-tertiary border-bottom">
      <div className="container flex-wrap">
        <Link className="navbar-brand" to="/">
          Help Desk
        </Link>

        {user ? (
          <>
            <div className="navbar-nav me-auto">
              {user.role === 'admin' && (
                <NavLink className="nav-link" to="/dashboard">
                  Dashboard
                </NavLink>
              )}
              <NavLink className="nav-link" to="/tickets">
                {user.role === 'admin' ? 'All tickets' : 'My tickets'}
              </NavLink>
            </div>
            <span className="navbar-text me-3 text-break">
              {user.name} ({user.role})
            </span>
            <button className="btn btn-sm btn-outline-light" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <div className="navbar-nav ms-auto">
            <NavLink className="nav-link" to="/login">
              Log in
            </NavLink>
            <NavLink className="nav-link" to="/register">
              Register
            </NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}
