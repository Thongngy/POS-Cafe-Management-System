import { Router } from 'express';
import { 
  getModifiers, 
  createSugarLevel, 
  deleteSugarLevel,
  createIceLevel,
  deleteIceLevel 
} from '../controllers/modifiers.controller';
import { authenticateToken } from '../middleware/auth';
import { AdminOnly } from '../middleware/roleGuard';

const router = Router();

router.get('/', authenticateToken, getModifiers);

router.post('/sugar', authenticateToken, AdminOnly, createSugarLevel);
router.delete('/sugar/:id', authenticateToken, AdminOnly, deleteSugarLevel);

router.post('/ice', authenticateToken, AdminOnly, createIceLevel);
router.delete('/ice/:id', authenticateToken, AdminOnly, deleteIceLevel);

export default router;
