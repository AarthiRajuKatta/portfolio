import { Router } from 'express';
import { requireAdmin } from '../adminLogin/adminLogin.middleware.js';
import {
  getAdminConnectSection,
  getPublicConnectSection,
  limitContactSubmissions,
  sendContactEmail,
  updateConnectSection,
} from './connectSection.controller.js';

export const connectSectionPublicRoutes = Router();
connectSectionPublicRoutes.get('/', getPublicConnectSection);
connectSectionPublicRoutes.post('/message', limitContactSubmissions, sendContactEmail);

export const connectSectionAdminRoutes = Router();
connectSectionAdminRoutes.use(requireAdmin);
connectSectionAdminRoutes.get('/', getAdminConnectSection);
connectSectionAdminRoutes.put('/', updateConnectSection);
