import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import adminLoginRoutes from './adminLogin/adminLogin.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/admin', adminLoginRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
