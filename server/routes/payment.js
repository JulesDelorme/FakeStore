const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment');
const { authenticate } = require('../middleware/auth');

router.post('/create-payment-intent', authenticate, paymentController.createPaymentIntent);

module.exports = router;
