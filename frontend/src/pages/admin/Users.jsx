import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import DataTable from '../../components/common/DataTable';
import FilterBar from '../../components/common/FilterBar';
import Alert from '../../components/common/Alert';

const filterFields = [
  { name: 'name', label: 'Name', placeholder: 'Filter by name' },
  { name: 'email', label: 'Email', placeholder: 'Filter by email' },
  { name: 'address', label: 'Address', placeholder: 'Filter by address' },
  {
    name: 'role',
    label: 'Role',
    type: 'select',
    options: [
      { value: '', label: 'All roles' },
      { value: 'SYSTEM_ADMIN', label: 'SYSTEM_ADMIN' },
      { value: 'NORMAL_USER', label: 'NORMAL_USER' },
      { value: 'STORE_OWNER', label: 'STORE_OWNER' },
    ],
  },
];

export default function AdminUsers() {
  const navigate = useNavigate();
  const location = useLocation();
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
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
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, order]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Users</h1>
      </div>
      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />
      <FilterBar fields={filterFields} values={filters} onChange={setFilters} />
      <div className="card">
        <DataTable
          columns={columns}
          data={users}
          sortBy={sortBy}
          order={order}
          onSortChange={(key, nextOrder) => { setSortBy(key); setOrder(nextOrder); }}
          loading={loading}
          emptyMessage="No users found."
          onRowClick={(row) => navigate(`/admin/users/${row.id}`)}
        />
      </div>
    </div>
  );
}
