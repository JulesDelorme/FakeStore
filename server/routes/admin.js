const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');
const { authenticate, requireAdmin } = require('../middleware/auth');

// All admin routes require authentication + ADMIN role
router.use(authenticate, requireAdmin);

// DASHBOARD
router.get('/dashboard', adminController.getDashboardData);

// ORDERS
router.get('/orders', adminController.getAllOrders);
router.put('/orders/:id', adminController.updateOrderStatus);

// MESSAGES & LOGS
router.get('/messages', adminController.getAllMessages);
router.get('/errors', adminController.getErrorLogs);
router.get('/items', adminController.getItemStats);

module.exports = router;
