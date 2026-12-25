import { Router } from 'express';
import { requireAdmin } from '../adminLogin/adminLogin.middleware.js';
import {
  createCard,
  deleteCard,
  listAdmin,
  listPublic,
  updateCard,
} from './technicalExpertise.controller.js';

export const technicalExpertisePublicRoutes = Router();
technicalExpertisePublicRoutes.get('/', listPublic);

export const technicalExpertiseAdminRoutes = Router();
technicalExpertiseAdminRoutes.use(requireAdmin);
technicalExpertiseAdminRoutes.get('/', listAdmin);
technicalExpertiseAdminRoutes.post('/', createCard);
technicalExpertiseAdminRoutes.put('/:id', updateCard);
technicalExpertiseAdminRoutes.delete('/:id', deleteCard);
