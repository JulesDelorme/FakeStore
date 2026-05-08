const express = require('express');
const router = express.Router();
const productController = require('../controllers/products');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/recommendations', productController.getRecommendations);
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Admin-only product management (also accessible via /admin/products but here for direct use)
router.post('/', authenticate, requireAdmin, productController.createProduct);
router.put('/:id', authenticate, requireAdmin, productController.updateProduct);
router.delete('/:id', authenticate, requireAdmin, productController.deleteProduct);

module.exports = router;
