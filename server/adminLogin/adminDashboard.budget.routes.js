import { Router } from 'express';
import { requireAdmin } from './adminLogin.middleware.js';
import { getBudget, saveBudget } from './adminDashboard.budget.controller.js';

const router = Router();

router.use(requireAdmin);
router.get('/', getBudget);
router.put('/', saveBudget);

export default router;
