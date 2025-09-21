import { Router } from 'express';
import { checkPaymentStatus, createPayment, handleWebhook } from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Protected route for creating a payment
router.post('/create-payment', protect, createPayment);

// Public route for handling webhooks
router.post('/webhook', handleWebhook);

// Protected route for checking payment status
router.get('/check-status/:collect_request_id', protect, checkPaymentStatus);

export default router;