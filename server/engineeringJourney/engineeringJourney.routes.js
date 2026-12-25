import { Router } from 'express';
import { requireAdmin } from '../adminLogin/adminLogin.middleware.js';
import {
  createMilestone,
  deleteMilestone,
  listAdmin,
  listPublic,
  updateMilestone,
} from './engineeringJourney.controller.js';

export const engineeringJourneyPublicRoutes = Router();
engineeringJourneyPublicRoutes.get('/', listPublic);

export const engineeringJourneyAdminRoutes = Router();
engineeringJourneyAdminRoutes.use(requireAdmin);
engineeringJourneyAdminRoutes.get('/', listAdmin);
engineeringJourneyAdminRoutes.post('/', createMilestone);
engineeringJourneyAdminRoutes.put('/:id', updateMilestone);
engineeringJourneyAdminRoutes.delete('/:id', deleteMilestone);
