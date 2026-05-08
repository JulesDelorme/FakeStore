const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, ordersController.createOrder);
router.get('/user/:userId', authenticate, ordersController.getUserOrders);
router.get('/:id', authenticate, ordersController.getOrderById);
router.get('/:id/invoice', authenticate, ordersController.downloadInvoice);

module.exports = router;
