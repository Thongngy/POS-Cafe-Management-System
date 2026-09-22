import { Router } from 'express';
import { getStaff, createStaff, updateStaff, deleteStaff } from '../controllers/staff.controller';
import { authenticateToken } from '../middleware/auth';
import { AdminOnly } from '../middleware/roleGuard';

const router = Router();

// All staff routes require Admin role
router.use(authenticateToken, AdminOnly);

router.get('/', getStaff);
router.post('/', createStaff);
router.put('/:id', updateStaff);
router.delete('/:id', deleteStaff);

export default router;
