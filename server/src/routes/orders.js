import { Router } from 'express';
import {
  createOrder,
  myOrders,
  getOrder,
  cancelOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect); // all order routes require auth

router.post('/', createOrder);
router.get('/mine', myOrders);
router.get('/:id', getOrder);
router.patch('/:id/cancel', cancelOrder);

export default router;
