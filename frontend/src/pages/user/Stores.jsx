import { useEffect, useState } from 'react';
import api from '../../api/axios';

function RatingControl({ store, onSaved }) {
  const [value, setValue] = useState(store.userRating || 5);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { setValue(store.userRating || 5); }, [store.userRating]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      const method = store.userRating == null ? 'post' : 'put';
      const res = await api[method](`/stores/${store.id}/rating`, { value: Number(value) });
      onSaved(store.id, res.data);
      setMsg('Saved');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 1500);
    }
  };

  return (
    <div className="rating-control">
      <select value={value} onChange={(e) => setValue(Number(e.target.value))} disabled={saving}>
        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
      <button className="btn btn-secondary btn-sm" onClick={save} disabled={saving}>
        {saving ? 'Saving...' : store.userRating == null ? 'Submit' : 'Modify'}
      </button>
      {msg && <span className="muted small">{msg}</span>}
    </div>
  );
}

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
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
      const res = await api.get('/stores', { params });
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

  const handleSaved = (storeId, data) => {
    setStores((prev) => prev.map((s) => (
      s.id === storeId ? { ...s, overallRating: data.overallRating, userRating: data.userRating } : s
    )));
  };

  return (
    <div className="page">
      <h1>Stores</h1>
      <p className="muted">Browse stores and submit or modify your rating (1-5).</p>
      {error && <div className="alert alert-error">{error}</div>}
      <form className="filters card" onSubmit={onFilterSubmit}>
        <input name="name" placeholder="Search by name" value={filters.name} onChange={onFilterChange} />
        <input name="address" placeholder="Search by address" value={filters.address} onChange={onFilterChange} />
        <button className="btn btn-secondary" type="submit">Search</button>
      </form>
      <div className="card table-wrap">
        {loading ? <p className="muted">Loading...</p> : (
          <table className="table">
            <thead>
              <tr>
                <th onClick={() => toggleSort('name')} className="sortable">Store Name{sortMark('name')}</th>
                <th onClick={() => toggleSort('address')} className="sortable">Address{sortMark('address')}</th>
                <th onClick={() => toggleSort('rating')} className="sortable">Overall Rating{sortMark('rating')}</th>
                <th>My Rating</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 && <tr><td colSpan="5" className="muted">No stores found.</td></tr>}
              {stores.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.address}</td>
                  <td>{s.overallRating ?? 'No ratings'}</td>
                  <td>{s.userRating ?? 'Not rated'}</td>
                  <td><RatingControl store={s} onSaved={handleSaved} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
