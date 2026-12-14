import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import DataTable from '../../components/common/DataTable';
import Alert from '../../components/common/Alert';
import StarRating from '../../components/common/StarRating';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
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
  }, [sortBy, order]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => (
        <div className="rating-display">
          <StarRating value={row.rating} readOnly />
          <span className="rating-number">{row.rating}/5</span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (row) => new Date(row.ratedAt).toLocaleString(),
    },
  ];

  return (
    <div className="page">
      <h1>Owner Dashboard</h1>
      <Alert type="error" message={error} onClose={() => setError('')} />
      {loading && !data && <p className="muted">Loading...</p>}
      {data && !data.store && <div className="card"><p>{data.message || 'No store assigned to this owner yet.'}</p></div>}
      {data && data.store && (
        <>
          <div className="card owner-store-card">
            <div>
              <div className="muted small">Store</div>
              <h2 className="owner-store-name">{data.store.name}</h2>
              <div className="muted">{data.store.address}</div>
            </div>
            <div className="owner-rating-blocks">
              <div className="owner-rating-block">
                <div className="muted small">Total Ratings</div>
                <div className="owner-rating-value">{data.totalRatings ?? data.raters.length}</div>
                <div className="owner-rating-spacer" aria-hidden="true" />
                <div className="muted small">ratings</div>
              </div>
              <div className="owner-rating-divider" aria-hidden="true" />
              <div className="owner-rating-block">
                <div className="muted small">Average Rating</div>
                <div className="owner-rating-value">{data.averageRating ?? 'N/A'}</div>
                <StarRating value={Math.round(data.averageRating || 0)} readOnly />
                <div className="muted small">{data.averageRating != null ? `${data.averageRating} out of 5` : 'No ratings yet'}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>Users Who Submitted Ratings</h2>
            <DataTable
              columns={columns}
              data={data.raters}
              sortBy={sortBy}
              order={order}
              onSortChange={(key, nextOrder) => { setSortBy(key); setOrder(nextOrder); }}
              loading={loading}
              emptyMessage="No ratings yet."
            />
          </div>
        </>
      )}
    </div>
  );
}
