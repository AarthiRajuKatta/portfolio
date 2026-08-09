import { Router } from 'express';
import { login, me } from './adminLogin.controller.js';
import { requireAdmin } from './adminLogin.middleware.js';

const router = Router();

router.post('/login', login);
router.get('/me', requireAdmin, me);

export default router;
