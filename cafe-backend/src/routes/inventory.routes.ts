import { Router } from 'express';
import { getInventory, createInventoryItem, updateInventoryItem, deleteInventoryItem, getRecipes, addRecipeIngredient, removeRecipeIngredient, addStockBatch, getInventoryHistory } from '../controllers/inventory.controller';
import { authenticateToken } from '../middleware/auth';
import { AdminOnly } from '../middleware/roleGuard';

const router = Router();

// Only Admins should manage the inventory in this basic version
router.get('/', authenticateToken, AdminOnly, getInventory);
router.post('/', authenticateToken, AdminOnly, createInventoryItem);
router.put('/:id', authenticateToken, AdminOnly, updateInventoryItem);
router.delete('/:id', authenticateToken, AdminOnly, deleteInventoryItem);
router.post('/:id/batches', authenticateToken, AdminOnly, addStockBatch);
router.get('/:id/history', authenticateToken, AdminOnly, getInventoryHistory);

// Recipes mapping
router.get('/recipes', authenticateToken, AdminOnly, getRecipes);
router.post('/recipes', authenticateToken, AdminOnly, addRecipeIngredient);
router.delete('/recipes/:id', authenticateToken, AdminOnly, removeRecipeIngredient);

export default router;
