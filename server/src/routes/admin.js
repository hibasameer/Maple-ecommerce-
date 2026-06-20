import { Router } from 'express';
import {
  createProduct,
  updateProduct,
  deleteProduct,
  listOrders,
  updateOrderStatus,
  dashboardStats,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/auth.js';

const router = Router();

router.use(protect, admin); // every admin route is locked down

router.get('/stats', dashboardStats);

router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/orders', listOrders);
router.patch('/orders/:id/status', updateOrderStatus);

export default router;
