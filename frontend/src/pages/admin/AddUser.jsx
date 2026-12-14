import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Field from '../../components/common/Field';
import Alert from '../../components/common/Alert';
import { validateUserName, validateEmail, validateAddress, validatePassword, hasErrors } from '../../utils/validation';

export default function AddUser() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'NORMAL_USER' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const next = {};
    const n = validateUserName(form.name); if (n) next.name = n;
    const em = validateEmail(form.email); if (em) next.email = em;
    const a = validateAddress(form.address); if (a) next.address = a;
    const p = validatePassword(form.password); if (p) next.password = p;
    if (!form.role) next.role = 'Role is required.';
    setErrors(next);
    if (hasErrors(next)) return;

    setSubmitting(true);
    try {
      await api.post('/admin/users', {
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        password: form.password,
        role: form.role,
      });
      navigate('/admin/users', { state: { success: 'User created successfully.' } });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        for (const item of data.errors) mapped[item.field] = item.msg;
        setErrors(mapped);
      }
      setServerError(data?.message || 'Failed to create user.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="card" style={{ maxWidth: 640 }}>
        <h1>Add User</h1>
        <Alert type="error" message={serverError} onClose={() => setServerError('')} />
        <form onSubmit={onSubmit} noValidate>
          <Field label="Name" htmlFor="name" error={errors.name}>
            <input id="name" name="name" value={form.name} onChange={onChange} placeholder="Enter your name (letters only)" />
            <div className="field-hint">{form.name.trim().length}/60</div>
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <input id="email" name="email" type="email" value={form.email} onChange={onChange} />
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password}>
            <input id="password" name="password" type="password" value={form.password} onChange={onChange} />
            <div className="field-hint">8-16 chars, 1 uppercase, 1 special character.</div>
          </Field>
          <Field label="Address" htmlFor="address" error={errors.address}>
            <textarea id="address" name="address" rows={3} value={form.address} onChange={onChange} />
            <div className="field-hint">{form.address.trim().length}/400</div>
          </Field>
          <Field label="Role" htmlFor="role" error={errors.role}>
            <select id="role" name="role" value={form.role} onChange={onChange}>
              <option value="NORMAL_USER">Normal User</option>
              <option value="SYSTEM_ADMIN">System Admin</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </Field>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </div>
    </div>
  );
}
