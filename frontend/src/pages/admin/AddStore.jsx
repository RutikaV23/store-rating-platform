import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Field from '../../components/common/Field';
import Alert from '../../components/common/Alert';
import { validateName, validateEmail, validateAddress, hasErrors } from '../../utils/validation';

export default function AddStore() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/admin/store-owners/available')
      .then((res) => setOwners(res.data.users))
      .catch(() => setOwners([]));
  }, []);

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const next = {};
    const n = validateName(form.name); if (n) next.name = n;
    const em = validateEmail(form.email); if (em) next.email = em;
    const a = validateAddress(form.address); if (a) next.address = a;
    setErrors(next);
    if (hasErrors(next)) return;

    setSubmitting(true);
    try {
      await api.post('/admin/stores', {
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        ownerId: form.ownerId ? Number(form.ownerId) : null,
      });
      navigate('/admin/stores', { state: { success: 'Store created successfully.' } });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        for (const item of data.errors) mapped[item.field] = item.msg;
        setErrors(mapped);
      }
      setServerError(data?.message || 'Failed to create store.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="card" style={{ maxWidth: 640 }}>
        <h1>Add Store</h1>
        <Alert type="error" message={serverError} onClose={() => setServerError('')} />
        <form onSubmit={onSubmit} noValidate>
          <Field label="Name" htmlFor="name" error={errors.name}>
            <input id="name" name="name" value={form.name} onChange={onChange} maxLength={60} placeholder="20-60 characters" />
            <div className="field-hint">{form.name.trim().length}/60</div>
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <input id="email" name="email" type="email" value={form.email} onChange={onChange} />
          </Field>
          <Field label="Address" htmlFor="address" error={errors.address}>
            <textarea id="address" name="address" rows={3} value={form.address} onChange={onChange} />
            <div className="field-hint">{form.address.trim().length}/400</div>
          </Field>
          <Field label="Owner (optional)" htmlFor="ownerId" error={errors.ownerId}>
            <select id="ownerId" name="ownerId" value={form.ownerId} onChange={onChange}>
              <option value="">No owner</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
              ))}
            </select>
          </Field>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Store'}
          </button>
        </form>
      </div>
    </div>
  );
}
