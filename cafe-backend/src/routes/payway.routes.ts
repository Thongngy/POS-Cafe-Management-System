import express, { Router } from 'express';
import { handlePaywayWebhook, checkStatus } from '../controllers/payway.controller';

const router = express.Router();

router.post('/webhook', handlePaywayWebhook);
router.get('/check-status/:orderId', checkStatus);

export default router;
