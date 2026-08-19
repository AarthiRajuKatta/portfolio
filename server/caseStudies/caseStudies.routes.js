import { Router } from 'express';
import { requireAdmin } from '../adminLogin/adminLogin.middleware.js';
import {
  listPublic,
  listAdmin,
  updateSettings,
  createCard,
  updateCard,
  deleteCard,
} from './caseStudies.controller.js';

export const caseStudiesPublicRoutes = Router();
caseStudiesPublicRoutes.get('/', listPublic);

export const caseStudiesAdminRoutes = Router();
caseStudiesAdminRoutes.use(requireAdmin);
caseStudiesAdminRoutes.get('/', listAdmin);
caseStudiesAdminRoutes.put('/settings', updateSettings);
caseStudiesAdminRoutes.post('/', createCard);
caseStudiesAdminRoutes.put('/:id', updateCard);
caseStudiesAdminRoutes.delete('/:id', deleteCard);
