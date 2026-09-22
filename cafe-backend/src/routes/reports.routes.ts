import { Router } from 'express';
import { getSummary, getSalesTrend, getTopItems, getOrdersReport, getMenuReport, getStockReport } from '../controllers/reports.controller';
import { authenticateToken } from '../middleware/auth';
import { AdminOnly } from '../middleware/roleGuard';

const router = Router();

// Only Admins should see reports
router.use(authenticateToken, AdminOnly);

router.get('/summary', getSummary);
router.get('/sales-trend', getSalesTrend);
router.get('/top-items', getTopItems);

router.get('/orders/data', getOrdersReport);
router.get('/menu/data', getMenuReport);
router.get('/stock/data', getStockReport);

export default router;
