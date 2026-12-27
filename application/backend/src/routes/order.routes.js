
import express from 'express';

import {
  placeOrder,
  getMyOrders,
} from '../controllers/order.controller.js';

import { authenticateUser } from '../middleware/authMiddleware.js';

const router = express.Router();

// Customer order operations
router.use(authenticateUser);

router.post('/', placeOrder);
router.get('/my-orders', getMyOrders);

export default router;
