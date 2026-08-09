import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAdminToken, fetchAdminMe } from './adminAuth';
import './adminLogin.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminMe()
      .then((data) => {
        if (active) setEmail(data.email || '');
      })
      .catch(() => {
        clearAdminToken();
        navigate('/admin', { replace: true });
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  function handleLogout() {
    clearAdminToken();
    navigate('/admin', { replace: true });
  }

  return (
    <main className="admin-screen admin-screen--dashboard">
      <header className="admin-dash__header">
        <div>
          <p className="admin-login__brand">Aarthi</p>
          <h1 className="admin-dash__title">Admin dashboard</h1>
          {email ? <p className="admin-muted">Signed in as {email}</p> : null}
        </div>
        <button className="admin-btn admin-btn--ghost" type="button" onClick={handleLogout}>
          Log out
        </button>
      </header>

      <section className="admin-dash__body">
        <h2>Welcome back</h2>
        <p className="admin-muted">
          You are in the admin area. Content tools can be added here next.
        </p>
      </section>
    </main>
  );
}

export default AdminDashboard;
