
import express from 'express';

import {
  getAllProducts,
  getCategories,
  getProductById,
} from '../controllers/product.controller.js';

const router = express.Router();

router.get('/', getAllProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);


export default router;
