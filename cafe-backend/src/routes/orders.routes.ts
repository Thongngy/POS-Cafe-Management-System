import { Router } from 'express';
import { createOrder, getOrders, updateOrderStatus, updateOrder } from '../controllers/orders.controller';
import { authenticateToken } from '../middleware/auth';
import { StaffAccess } from '../middleware/roleGuard';

const router = Router();

// Get active orders (All staff)
router.get('/', authenticateToken, StaffAccess, getOrders);

// Create an order (All staff)
router.post('/', authenticateToken, StaffAccess, createOrder);

// Update order items in-place (All staff)
router.put('/:id', authenticateToken, StaffAccess, updateOrder);

// Update order status (All staff)
router.patch('/:id', authenticateToken, StaffAccess, updateOrderStatus);

export default router;
