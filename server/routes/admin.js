const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.use(authenticate, requireAdmin);

// Dashboard
router.get('/dashboard', adminController.getDashboardData);

// Orders
router.get('/orders', adminController.getAllOrders);
router.put('/orders/:id', adminController.updateOrderStatus);
router.delete('/orders/:id', adminController.deleteOrder);

// Messages
router.get('/messages', adminController.getAllMessages);
router.put('/messages/:id/read', adminController.markMessageRead);

// Products CRUD
router.get('/products', adminController.getAdminProducts);
router.post('/products', adminController.createProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

// Users
router.get('/users', adminController.getAllUsers);

module.exports = router;
