import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sortBy, order };
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [sortBy, order]); // eslint-disable-line

  const toggleSort = (field) => {
    if (sortBy === field) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(field); setOrder('asc'); }
  };

  const onFilterChange = (e) => setFilters((p) => ({ ...p, [e.target.name]: e.target.value }));
  const onFilterSubmit = (e) => { e.preventDefault(); load(); };

  const sortMark = (field) => (sortBy === field ? (order === 'asc' ? ' ▲' : ' ▼') : '');

  return (
    <div className="page">
      <div className="page-header">
        <h1>Users</h1>
        <Link className="btn btn-primary" to="/admin/users/new">Add User</Link>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <form className="filters card" onSubmit={onFilterSubmit}>
        <input name="name" placeholder="Filter name" value={filters.name} onChange={onFilterChange} />
        <input name="email" placeholder="Filter email" value={filters.email} onChange={onFilterChange} />
        <input name="address" placeholder="Filter address" value={filters.address} onChange={onFilterChange} />
        <select name="role" value={filters.role} onChange={onFilterChange}>
          <option value="">All roles</option>
          <option value="SYSTEM_ADMIN">SYSTEM_ADMIN</option>
          <option value="NORMAL_USER">NORMAL_USER</option>
          <option value="STORE_OWNER">STORE_OWNER</option>
        </select>
        <button className="btn btn-secondary" type="submit">Apply</button>
      </form>
      <div className="card table-wrap">
        {loading ? <p className="muted">Loading...</p> : (
          <table className="table">
            <thead>
              <tr>
                <th onClick={() => toggleSort('name')} className="sortable">Name{sortMark('name')}</th>
                <th onClick={() => toggleSort('email')} className="sortable">Email{sortMark('email')}</th>
                <th onClick={() => toggleSort('address')} className="sortable">Address{sortMark('address')}</th>
                <th onClick={() => toggleSort('role')} className="sortable">Role{sortMark('role')}</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && <tr><td colSpan="4" className="muted">No users found.</td></tr>}
              {users.map((u) => (
                <tr key={u.id}>
                  <td><Link to={`/admin/users/${u.id}`}>{u.name}</Link></td>
                  <td>{u.email}</td>
                  <td>{u.address}</td>
                  <td>{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
