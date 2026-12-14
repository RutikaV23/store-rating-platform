import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  return (
    <div className="page">
      <h1>Admin Dashboard</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <p className="muted">Loading...</p>}
      {data && (
        <div className="stats-grid">
          <div className="card stat-card"><div className="stat-label">Total Users</div><div className="stat-value">{data.totalUsers}</div></div>
          <div className="card stat-card"><div className="stat-label">Total Stores</div><div className="stat-value">{data.totalStores}</div></div>
          <div className="card stat-card"><div className="stat-label">Total Ratings</div><div className="stat-value">{data.totalRatings}</div></div>
        </div>
      )}
    </div>
  );
}
