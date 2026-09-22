import { Router } from 'express';
import { getLocations, createLocation, deleteLocation } from '../controllers/locations.controller';
import { authenticateToken } from '../middleware/auth';
import { AdminOnly } from '../middleware/roleGuard';

const router = Router();

router.get('/', authenticateToken, getLocations);
router.post('/', authenticateToken, AdminOnly, createLocation);
router.delete('/:id', authenticateToken, AdminOnly, deleteLocation);

export default router;
