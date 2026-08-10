import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import adminLoginRoutes from './adminLogin/adminLogin.routes.js';
import adminDashboardEventRoutes from './adminLogin/adminDashboard.event.routes.js';
import {
  socialMediaPublicRoutes,
  socialMediaAdminRoutes,
} from './socialMedia/socialMedia.routes.js';
import { connectDb } from './utils/db.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/admin', adminLoginRoutes);
app.use('/api/admin/events', adminDashboardEventRoutes);
app.use('/api/admin/social-media', socialMediaAdminRoutes);
app.use('/api/social-media', socialMediaPublicRoutes);

try {
  await connectDb();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (err) {
  console.error('Server not started — database connection failed:', err.message);
  process.exit(1);
}
