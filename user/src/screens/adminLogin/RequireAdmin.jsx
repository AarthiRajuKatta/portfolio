import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { fetchAdminMe, clearAdminToken, isAdminLoggedIn } from './adminAuth';
import './adminLogin.css';

function RequireAdmin({ children }) {
  const location = useLocation();
  const [status, setStatus] = useState(() => (isAdminLoggedIn() ? 'loading' : 'denied'));

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      setStatus('denied');
      return undefined;
    }

    let active = true;

    fetchAdminMe()
      .then(() => {
        if (active) setStatus('ok');
      })
      .catch(() => {
        clearAdminToken();
        if (active) setStatus('denied');
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === 'loading') {
    return (
      <div className="admin-gate">
        <p>Checking session…</p>
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/admin" replace state={{ from: location }} />;
  }

  return children;
}

export default RequireAdmin;
