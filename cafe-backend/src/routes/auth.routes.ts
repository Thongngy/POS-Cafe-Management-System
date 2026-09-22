import { Router } from 'express';
import { login, register } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth';
import { AdminOnly } from '../middleware/roleGuard';

const router = Router();

router.post('/login', login);
router.post('/register', authenticateToken, AdminOnly, register);

export default router;
