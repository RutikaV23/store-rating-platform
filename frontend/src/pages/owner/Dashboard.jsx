import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/owner/dashboard', { params: { sortBy, order } });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [sortBy, order]); // eslint-disable-line

  const toggleSort = (field) => {
    if (sortBy === field) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(field); setOrder('asc'); }
  };
  const sortMark = (field) => (sortBy === field ? (order === 'asc' ? ' ▲' : ' ▼') : '');

  return (
    <div className="page">
      <h1>Owner Dashboard</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {loading && !data && <p className="muted">Loading...</p>}
      {data && !data.store && <div className="card"><p>{data.message || 'No store assigned to this owner yet.'}</p></div>}
      {data && data.store && (
        <>
          <div className="stats-grid">
            <div className="card stat-card"><div className="stat-label">Store</div><div className="stat-value stat-small">{data.store.name}</div></div>
            <div className="card stat-card"><div className="stat-label">Average Rating</div><div className="stat-value">{data.averageRating ?? 'N/A'}</div></div>
            <div className="card stat-card"><div className="stat-label">Total Ratings</div><div className="stat-value">{data.totalRatings}</div></div>
          </div>

          <div className="card table-wrap">
            <h2>Users Who Rated Your Store</h2>
            <table className="table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('name')} className="sortable">Name{sortMark('name')}</th>
                  <th onClick={() => toggleSort('email')} className="sortable">Email{sortMark('email')}</th>
                  <th onClick={() => toggleSort('rating')} className="sortable">Rating{sortMark('rating')}</th>
                  <th onClick={() => toggleSort('createdAt')} className="sortable">Rated At{sortMark('createdAt')}</th>
                </tr>
              </thead>
              <tbody>
                {data.raters.length === 0 && <tr><td colSpan="4" className="muted">No ratings yet.</td></tr>}
                {data.raters.map((r) => (
                  <tr key={`${r.userId}-${r.ratedAt}`}>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.rating}</td>
                    <td>{new Date(r.ratedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
