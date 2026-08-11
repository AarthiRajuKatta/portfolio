import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { isAdminLoggedIn, loginAdmin, fetchAdminMe } from './adminAuth';
import './adminLogin.css';

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(isAdminLoggedIn());
  const [alreadyIn, setAlreadyIn] = useState(false);

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      setChecking(false);
      return undefined;
    }

    let active = true;
    fetchAdminMe()
      .then(() => {
        if (active) setAlreadyIn(true);
      })
      .catch(() => {
        if (active) setChecking(false);
      });

    const timeout = window.setTimeout(() => {
      if (active) setChecking(false);
    }, 12000);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await loginAdmin(email, password, rememberMe);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <main className="admin-screen">
        <p className="admin-muted">Checking session…</p>
      </main>
    );
  }

  if (alreadyIn) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <main className="admin-screen">
      <form className="admin-login" onSubmit={handleSubmit} noValidate>
        <header className="admin-login__header">
          <p className="admin-login__brand">Aarthi</p>
          <h1 className="admin-login__title">Welcome Back</h1>
          <p className="admin-login__subtitle">
            Enter your email and password to access your account.
          </p>
        </header>

        <label className="admin-field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="username"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="admin-field">
          <span>Password</span>
          <div className="admin-field__password">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="admin-field__toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </label>

        <div className="admin-login__row">
          <label className="admin-remember">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember Me</span>
          </label>
        </div>

        {error ? <p className="admin-error" role="alert">{error}</p> : null}

        <button className="admin-btn" type="submit" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log In'}
        </button>
      </form>
    </main>
  );
}

export default AdminLogin;
