import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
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
      const res = await api.get('/admin/stores', { params });
      setStores(res.data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores');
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
        <h1>Stores</h1>
        <Link className="btn btn-primary" to="/admin/stores/new">Add Store</Link>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <form className="filters card" onSubmit={onFilterSubmit}>
        <input name="name" placeholder="Filter name" value={filters.name} onChange={onFilterChange} />
        <input name="email" placeholder="Filter email" value={filters.email} onChange={onFilterChange} />
        <input name="address" placeholder="Filter address" value={filters.address} onChange={onFilterChange} />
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
                <th onClick={() => toggleSort('rating')} className="sortable">Rating{sortMark('rating')}</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 && <tr><td colSpan="4" className="muted">No stores found.</td></tr>}
              {stores.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.address}</td>
                  <td>{s.rating ?? 'No ratings'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
