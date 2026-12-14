import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateLogin, hasErrors } from '../../utils/validation';
import { homeForRole } from '../../components/layout/ProtectedRoute';
import Field from '../../components/common/Field';

export default function Login() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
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
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      const loggedIn = await login(form.email.trim(), form.password);
      navigate(homeForRole(loggedIn.role), { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        for (const item of data.errors) mapped[item.field] = item.msg;
        setErrors(mapped);
      }
      setServerError(data?.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Login</h1>
        <p className="muted">Sign in to access the Store Rating Platform.</p>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        <form onSubmit={onSubmit} noValidate>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <input id="email" name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" />
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password}>
            <input id="password" name="password" type="password" value={form.password} onChange={onChange} autoComplete="current-password" />
          </Field>
          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>
        <p className="muted auth-footer">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
