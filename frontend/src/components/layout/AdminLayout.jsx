import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-title">Admin</div>
        <NavLink to="/admin" end className="sidebar-link">Dashboard</NavLink>
        <NavLink to="/admin/users" className="sidebar-link">Users</NavLink>
        <NavLink to="/admin/stores" className="sidebar-link">Stores</NavLink>
        <NavLink to="/admin/users/new" className="sidebar-link">Add User</NavLink>
        <NavLink to="/admin/stores/new" className="sidebar-link">Add Store</NavLink>
      </aside>
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}
