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
import JourneyAdmin from './screens/engineeringJourneyAdmin/JourneyAdmin';
import TechnicalExpertiseAdmin from './screens/technicalExpertiseAdmin/TechnicalExpertiseAdmin';
import ConnectAdmin from './screens/connectAdmin/ConnectAdmin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/projects/:slug" element={<ProjectShowcase />} />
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
        <Route
          path="/admin/engineering-journey"
          element={
            <RequireAdmin>
              <JourneyAdmin />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/technical-expertise"
          element={
            <RequireAdmin>
              <TechnicalExpertiseAdmin />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/connect-section"
          element={
            <RequireAdmin>
              <ConnectAdmin />
            </RequireAdmin>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
