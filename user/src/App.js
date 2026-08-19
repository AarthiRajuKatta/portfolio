import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './screens/landing/Landing';
import AdminLogin from './screens/adminLogin/AdminLogin';
import RequireAdmin from './screens/adminLogin/RequireAdmin';
import AdminDashboard from './screens/adminLogin/AdminDashboard';
import SocialMedia from './screens/socialMedia/SocialMedia';
import AboutControl from './screens/aboutcontrol/AboutControl';
import FeaturedProjects from './screens/featuredProjects/FeaturedProjects';
import CaseStudiesAdmin from './screens/caseStudiesAdmin/CaseStudiesAdmin';
import ProjectShowcase from './screens/projectShowcase/ProjectShowcase';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/project/:projectId" element={<ProjectShowcase />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <RequireAdmin>
              <AdminDashboard />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/social-media"
          element={
            <RequireAdmin>
              <SocialMedia />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/about"
          element={
            <RequireAdmin>
              <AboutControl />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/projects"
          element={
            <RequireAdmin>
              <FeaturedProjects />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/case-studies"
          element={
            <RequireAdmin>
              <CaseStudiesAdmin />
            </RequireAdmin>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
