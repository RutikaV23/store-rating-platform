import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { homeForRole } from './ProtectedRoute';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const home = homeForRole(user.role);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={home} className="brand">Store Rating Platform</Link>
        <nav className="nav-links">
          {user.role === 'SYSTEM_ADMIN' && (
            <>
              <NavLink to="/admin">Dashboard</NavLink>
              <NavLink to="/admin/users">Users</NavLink>
              <NavLink to="/admin/stores">Stores</NavLink>
            </>
          )}
          {user.role === 'NORMAL_USER' && <NavLink to="/stores">Stores</NavLink>}
          {user.role === 'STORE_OWNER' && <NavLink to="/owner">My Store</NavLink>}
        </nav>
        <div className="nav-right">
          <span className="user-badge">{user.name} <small>({user.role.replace('_', ' ')})</small></span>
          <Link className="btn btn-secondary btn-sm" to="/change-password">Change Password</Link>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </header>
  );
}
