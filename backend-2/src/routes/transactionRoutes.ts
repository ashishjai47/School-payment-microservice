import { Router } from 'express';
import { 
    getAllTransactions,
    getTransactionsBySchool,
    getTransactionStatus
} from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Applies the 'protect' middleware to all routes in this file
router.use(protect);

router.get('/', getAllTransactions);
router.get('/school/:schoolId', getTransactionsBySchool);
router.get('/status/:customOrderId', getTransactionStatus);

export default router;