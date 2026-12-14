import { useState } from 'react';
import api from '../api/axios';
import Field from '../components/common/Field';
import Alert from '../components/common/Alert';
import { validatePasswordChange, hasErrors } from '../utils/validation';

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');
    const nextErrors = validatePasswordChange(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      const res = await api.put('/auth/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess(res.data.message || 'Password updated successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        for (const item of data.errors) mapped[item.field] = item.msg;
        setErrors(mapped);
      }
      setServerError(data?.message || 'Failed to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="card" style={{ maxWidth: 520 }}>
        <h1>Change Password</h1>
        <p className="muted">Update your password. This applies to all roles.</p>
        <Alert type="error" message={serverError} onClose={() => setServerError('')} />
        <Alert type="success" message={success} onClose={() => setSuccess('')} />
        <form onSubmit={onSubmit} noValidate>
          <Field label="Current Password" htmlFor="currentPassword" error={errors.currentPassword}>
            <input id="currentPassword" name="currentPassword" type="password" value={form.currentPassword} onChange={onChange} autoComplete="current-password" />
          </Field>
          <Field label="New Password" htmlFor="newPassword" error={errors.newPassword}>
            <input id="newPassword" name="newPassword" type="password" value={form.newPassword} onChange={onChange} autoComplete="new-password" />
            <div className="field-hint">8-16 chars, 1 uppercase, 1 special character.</div>
          </Field>
          <Field label="Confirm New Password" htmlFor="confirmPassword" error={errors.confirmPassword}>
            <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword} onChange={onChange} autoComplete="new-password" />
          </Field>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
