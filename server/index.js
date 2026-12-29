import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import adminLoginRoutes from './adminLogin/adminLogin.routes.js';
import adminDashboardEventRoutes from './adminLogin/adminDashboard.event.routes.js';
import adminDashboardBudgetRoutes from './adminLogin/adminDashboard.budget.routes.js';
import {
  socialMediaPublicRoutes,
  socialMediaAdminRoutes,
} from './socialMedia/socialMedia.routes.js';
import {
  aboutPublicRoutes,
  aboutAdminRoutes,
} from './aboutControl/aboutControl.routes.js';
import {
  featuredProjectsPublicRoutes,
  featuredProjectsAdminRoutes,
} from './featuredProjects/featuredProjects.routes.js';
import {
  caseStudiesPublicRoutes,
  caseStudiesAdminRoutes,
} from './caseStudies/caseStudies.routes.js';
import {
  engineeringJourneyPublicRoutes,
  engineeringJourneyAdminRoutes,
} from './engineeringJourney/engineeringJourney.routes.js';
import {
  technicalExpertisePublicRoutes,
  technicalExpertiseAdminRoutes,
} from './technicalExpertise/technicalExpertise.routes.js';
import {
  connectSectionPublicRoutes,
  connectSectionAdminRoutes,
} from './connectSection/connectSection.routes.js';
import { connectDb } from './utils/db.js';
import { migrateLocalMediaToSupabase } from './utils/migrateLocalMedia.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/admin', adminLoginRoutes);
app.use('/api/admin/events', adminDashboardEventRoutes);
app.use('/api/admin/budget', adminDashboardBudgetRoutes);
app.use('/api/admin/social-media', socialMediaAdminRoutes);
app.use('/api/admin/about', aboutAdminRoutes);
app.use('/api/admin/projects', featuredProjectsAdminRoutes);
app.use('/api/admin/case-studies', caseStudiesAdminRoutes);
app.use('/api/admin/engineering-journey', engineeringJourneyAdminRoutes);
app.use('/api/admin/technical-expertise', technicalExpertiseAdminRoutes);
app.use('/api/admin/connect-section', connectSectionAdminRoutes);
app.use('/api/social-media', socialMediaPublicRoutes);
app.use('/api/about', aboutPublicRoutes);
app.use('/api/projects', featuredProjectsPublicRoutes);
app.use('/api/case-studies', caseStudiesPublicRoutes);
app.use('/api/engineering-journey', engineeringJourneyPublicRoutes);
app.use('/api/technical-expertise', technicalExpertisePublicRoutes);
app.use('/api/connect-section', connectSectionPublicRoutes);

try {
  await connectDb();
  await migrateLocalMediaToSupabase();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (err) {
  console.error('Server not started — database connection failed:', err.message);
  process.exitCode = 1;
}
