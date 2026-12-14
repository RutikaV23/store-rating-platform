import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateSignup, hasErrors } from '../../utils/validation';
import { homeForRole } from '../../components/layout/ProtectedRoute';
import Field from '../../components/common/Field';

export default function Signup() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && user) return <Navigate to={homeForRole(user.role)} replace />;

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const nextErrors = validateSignup(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      const newUser = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        password: form.password,
      });
      navigate(homeForRole(newUser.role), { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        for (const item of data.errors) mapped[item.field] = item.msg;
        setErrors(mapped);
      }
      setServerError(data?.message || 'Signup failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Create Account</h1>
        <p className="muted">Register as a normal user to rate stores.</p>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        <form onSubmit={onSubmit} noValidate>
          <Field label="Name" htmlFor="name" error={errors.name}>
            <input id="name" name="name" type="text" value={form.name} onChange={onChange} maxLength={60} placeholder="20-60 characters" />
            <div className="field-hint">{form.name.trim().length}/60</div>
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <input id="email" name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" />
          </Field>
          <Field label="Address" htmlFor="address" error={errors.address}>
            <textarea id="address" name="address" value={form.address} onChange={onChange} rows={3} placeholder="Max 400 characters" />
            <div className="field-hint">{form.address.trim().length}/400</div>
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password}>
            <input id="password" name="password" type="password" value={form.password} onChange={onChange} autoComplete="new-password" />
            <div className="field-hint">8-16 chars, 1 uppercase, 1 special character.</div>
          </Field>
          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <p className="muted auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
