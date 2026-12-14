import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import DataTable from '../../components/common/DataTable';
import FilterBar from '../../components/common/FilterBar';
import StarRating from '../../components/common/StarRating';
import Alert from '../../components/common/Alert';

const filterFields = [
  { name: 'name', label: 'Store Name', placeholder: 'Search by name' },
  { name: 'address', label: 'Address', placeholder: 'Search by address' },
];

function RatingAction({ store, onSaved }) {
  const [editing, setEditing] = useState(store.userRating == null);
  const [value, setValue] = useState(store.userRating || 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setValue(store.userRating || 0);
    setEditing(store.userRating == null);
  }, [store.userRating]);

  const save = async () => {
    if (value < 1 || value > 5) {
      setError('Select a rating from 1 to 5.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const method = store.userRating == null ? 'post' : 'put';
      const res = await api[method](`/stores/${store.id}/rating`, { value: Number(value) });
      onSaved(store.id, res.data);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save rating.');
    } finally {
      setSaving(false);
    }
  };

  if (store.userRating != null && !editing) {
    return (
      <div className="rating-action">
        <button className="btn btn-secondary btn-sm" onClick={() => { setEditing(true); setValue(store.userRating); }}>
          Modify Rating
        </button>
      </div>
    );
  }

  return (
    <div className="rating-action">
      <StarRating value={value} onChange={setValue} />
      <div className="rating-action-buttons">
        <button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : store.userRating == null ? 'Submit Rating' : 'Save'}
        </button>
        {store.userRating != null && (
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => { setEditing(false); setValue(store.userRating); setError(''); }}>
            Cancel
          </button>
        )}
      </div>
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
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
  }, [filters, sortBy, order]);

  useEffect(() => { load(); }, [load]);

  const handleSaved = (storeId, data) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, overallRating: data.overallRating, userRating: data.userRating } : s))
    );
    setSuccess('Rating saved successfully.');
    setTimeout(() => setSuccess(''), 2000);
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'rating',
      label: 'Overall Rating',
      sortable: true,
      render: (row) => row.overallRating == null ? 'No ratings' : (
        <div className="rating-display">
          <StarRating value={Math.round(row.overallRating)} readOnly />
          <span className="rating-number">{row.overallRating}</span>
        </div>
      ),
    },
    {
      key: 'userRating',
      label: "User's Submitted Rating",
      render: (row) => row.userRating == null ? <span className="muted">Not rated</span> : (
        <div className="rating-display">
          <StarRating value={row.userRating} readOnly />
          <span className="rating-number">{row.userRating}/5</span>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (row) => <RatingAction store={row} onSaved={handleSaved} />,
    },
  ];

  return (
    <div className="page">
      <h1>Stores</h1>
      <p className="muted">Search stores and submit or modify your rating.</p>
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
