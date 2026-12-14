import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import Alert from '../../components/common/Alert';
import StarRating from '../../components/common/StarRating';

export default function UserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/admin/users/${id}`)
      .then((res) => setUser(res.data.user))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load user'));
  }, [id]);

  return (
    <div className="page">
      <p><Link to="/admin/users">← Back to users</Link></p>
      <h1>User Details</h1>
      <Alert type="error" message={error} onClose={() => setError('')} />
      {!user && !error && <p className="muted">Loading...</p>}
      {user && (
        <div className="card detail-card">
          <dl className="detail-list">
            <dt>Name</dt><dd>{user.name}</dd>
            <dt>Email</dt><dd>{user.email}</dd>
            <dt>Address</dt><dd>{user.address}</dd>
            <dt>Role</dt><dd>{user.role}</dd>
            {user.role === 'STORE_OWNER' && (
              <>
                <dt>Store Name</dt><dd>{user.store ? user.store.name : 'No store assigned'}</dd>
                <dt>Rating</dt>
                <dd>
                  {user.store ? (
                    user.store.rating == null ? (
                      'No ratings yet'
                    ) : (
                      <div className="rating-display">
                        <StarRating value={Math.round(user.store.rating)} readOnly />
                        <span className="rating-number">{user.store.rating} / 5</span>
                      </div>
                    )
                  ) : '-'}
                </dd>
              </>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}
