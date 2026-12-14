import { useEffect, useState } from 'react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import Alert from '../../components/common/Alert';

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
      <Alert type="error" message={error} onClose={() => setError('')} />
      {!data && !error && <p className="muted">Loading...</p>}
      {data && (
        <div className="stats-grid">
          <StatCard title="Total Users" value={data.totalUsers} />
          <StatCard title="Total Stores" value={data.totalStores} />
          <StatCard title="Total Submitted Ratings" value={data.totalRatings} />
        </div>
      )}
    </div>
  );
}
