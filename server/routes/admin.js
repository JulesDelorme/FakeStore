const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');

// DASHBOARD
router.get('/dashboard', adminController.getDashboardData);

// ORDERS
router.get('/orders', adminController.getAllOrders);
router.put('/orders/:id', adminController.updateOrderStatus);

// MESSAGES & LOGS
router.get('/messages', adminController.getAllMessages);
router.get('/errors', adminController.getErrorLogs); // In a real app, protect this!
router.get('/items', adminController.getItemStats);

module.exports = router;
