import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './screens/landing/Landing';
import AdminLogin from './screens/adminLogin/AdminLogin';
import RequireAdmin from './screens/adminLogin/RequireAdmin';
import AdminDashboard from './screens/adminLogin/AdminDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <RequireAdmin>
              <AdminDashboard />
            </RequireAdmin>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
