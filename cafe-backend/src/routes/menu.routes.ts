import { Router } from 'express';
import { getMenu, createMenuItem, updateMenuItem, deleteMenuItem, createCategory, updateCategory, deleteCategory, uploadImage } from '../controllers/menu.controller';
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'item-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });
import { authenticateToken } from '../middleware/auth';
import { AdminOnly } from '../middleware/roleGuard';

const router = Router();

// Publicly readable menu (or restricted to logged-in users based on requirements)
// Waiter and Cashier need access, so we'll just require authentication.
router.get('/', authenticateToken, getMenu);

// Admin only routes
router.post('/upload', authenticateToken, AdminOnly, upload.single('image'), uploadImage);
router.post('/', authenticateToken, AdminOnly, createMenuItem);
router.put('/:id', authenticateToken, AdminOnly, updateMenuItem);
router.delete('/:id', authenticateToken, AdminOnly, deleteMenuItem);

// Categories
router.post('/categories', authenticateToken, AdminOnly, createCategory);
router.put('/categories/:id', authenticateToken, AdminOnly, updateCategory);
router.delete('/categories/:id', authenticateToken, AdminOnly, deleteCategory);

export default router;
