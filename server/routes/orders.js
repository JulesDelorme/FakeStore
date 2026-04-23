const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders');
const { authenticate } = require('../middleware/auth');

// Creating an order requires authentication
router.post('/', authenticate, ordersController.createOrder);

// Viewing orders requires authentication
router.get('/user/:userId', authenticate, ordersController.getUserOrders);
router.get('/:id', authenticate, ordersController.getOrderById);

module.exports = router;
