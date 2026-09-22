import { Router } from 'express';
import { getTables, createTable, deleteTable } from '../controllers/tables.controller';
import { authenticateToken } from '../middleware/auth';
import { AdminOnly } from '../middleware/roleGuard';

const router = Router();

// List all tables (Accessible to all authenticated staff)
router.get('/', authenticateToken, getTables);

// Create new table (Admin only)
router.post('/', authenticateToken, AdminOnly, createTable);

// Delete table (Admin only)
router.delete('/:id', authenticateToken, AdminOnly, deleteTable);

export default router;
