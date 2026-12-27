
import express from 'express';

import {
  authenticateUser,
  authorizeAdmin,
} from '../middleware/authMiddleware.js';

import {
    addAdminProduct,
    getAdminProducts,
  getDashboardStats,
  updateAdminProduct,
  deleteAdminProduct,
    getAdminCategories,
    addAdminCategory,
    updateAdminCategory,
    deleteAdminCategory,
    getAdminInventory,
    updateAdminInventory,
    getAdminOrders,
    updateAdminOrderStatus,
} from '../controllers/admin.controller.js';
import {
  uploadProductImage,
} from '../controllers/admin.controller.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Protect all admin endpoints
router.use(authenticateUser, authorizeAdmin);

// Dashboard
router.get('/dashboard', getDashboardStats);
// Product management
router.get('/products', getAdminProducts);
router.post('/products', addAdminProduct);
router.put('/products/:id', updateAdminProduct);
router.delete('/products/:id', deleteAdminProduct);
// Category management
router.get('/categories', getAdminCategories);
router.post('/categories', addAdminCategory);
router.put('/categories/:id', updateAdminCategory);
router.delete('/categories/:id', deleteAdminCategory);
// Inventory management
router.get('/inventory', getAdminInventory);
router.patch('/inventory/:id', updateAdminInventory);
// Order management
router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', updateAdminOrderStatus);
router.post(
  '/products/upload-image',
  upload.single('image'),
  uploadProductImage
);

export default router;
