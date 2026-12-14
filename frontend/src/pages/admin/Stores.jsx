import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import DataTable from '../../components/common/DataTable';
import FilterBar from '../../components/common/FilterBar';
import Alert from '../../components/common/Alert';
import StarRating from '../../components/common/StarRating';

const filterFields = [
  { name: 'name', label: 'Name', placeholder: 'Filter by name' },
  { name: 'email', label: 'Email', placeholder: 'Filter by email' },
  { name: 'address', label: 'Address', placeholder: 'Filter by address' },
];

export default function AdminStores() {
  const navigate = useNavigate();
  const location = useLocation();
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');

  useEffect(() => {
    if (location.state?.success) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const load = useCallback(async () => {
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
  }, [filters, sortBy, order]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => row.rating == null ? 'No ratings' : (
        <div className="rating-display">
          <StarRating value={Math.round(row.rating)} readOnly />
          <span className="rating-number">{row.rating}</span>
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Stores</h1>
      </div>
      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />
      <FilterBar fields={filterFields} values={filters} onChange={setFilters} />
      <div className="card">
        <DataTable
          columns={columns}
          data={stores}
          sortBy={sortBy}
          order={order}
          onSortChange={(key, nextOrder) => { setSortBy(key); setOrder(nextOrder); }}
          loading={loading}
          emptyMessage="No stores found."
        />
      </div>
    </div>
  );
}
