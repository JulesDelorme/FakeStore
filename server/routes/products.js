const express = require('express');
const router = express.Router();
const productController = require('../controllers/products');

router.get('/recommendations', productController.getRecommendations);
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

module.exports = router;
