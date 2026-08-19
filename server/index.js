import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import adminLoginRoutes from './adminLogin/adminLogin.routes.js';
import adminDashboardEventRoutes from './adminLogin/adminDashboard.event.routes.js';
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
import { RESUMES_DIR } from './aboutControl/aboutControl.controller.js';
import { connectDb } from './utils/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/assets/resumes', express.static(RESUMES_DIR));
app.use(
  '/assets',
  express.static(path.resolve(__dirname, '../user/src/assets'))
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/admin', adminLoginRoutes);
app.use('/api/admin/events', adminDashboardEventRoutes);
app.use('/api/admin/social-media', socialMediaAdminRoutes);
app.use('/api/admin/about', aboutAdminRoutes);
app.use('/api/admin/projects', featuredProjectsAdminRoutes);
app.use('/api/admin/case-studies', caseStudiesAdminRoutes);
app.use('/api/social-media', socialMediaPublicRoutes);
app.use('/api/about', aboutPublicRoutes);
app.use('/api/projects', featuredProjectsPublicRoutes);
app.use('/api/case-studies', caseStudiesPublicRoutes);

try {
  await connectDb();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (err) {
  console.error('Server not started — database connection failed:', err.message);
  process.exit(1);
}
