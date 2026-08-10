import { Router } from 'express';
import { requireAdmin } from './adminLogin.middleware.js';
import {
  listEvents,
  createEvent,
  deleteEvent,
} from './adminDashboard.event.controller.js';

const router = Router();

router.use(requireAdmin);
router.get('/', listEvents);
router.post('/', createEvent);
router.delete('/:id', deleteEvent);

export default router;
