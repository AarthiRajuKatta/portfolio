import { Router } from 'express';
import { requireAdmin } from '../adminLogin/adminLogin.middleware.js';
import {
  listPublic,
  listAdmin,
  createItem,
  updateItem,
  deleteItem,
} from './socialMedia.controller.js';

export const socialMediaPublicRoutes = Router();
socialMediaPublicRoutes.get('/', listPublic);

export const socialMediaAdminRoutes = Router();
socialMediaAdminRoutes.use(requireAdmin);
socialMediaAdminRoutes.get('/', listAdmin);
socialMediaAdminRoutes.post('/', createItem);
socialMediaAdminRoutes.put('/:id', updateItem);
socialMediaAdminRoutes.delete('/:id', deleteItem);
