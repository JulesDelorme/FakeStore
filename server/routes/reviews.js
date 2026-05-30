const express = require('express');
const router = express.Router();
const reviewsController = require('../controllers/reviews');
const { authenticate } = require('../middleware/auth');

router.get('/:id', reviewsController.getProductReviews);
// Auth required: userId and userName come from the JWT, not the body
router.post('/', authenticate, reviewsController.addReview);
router.put('/:id', authenticate, reviewsController.updateReview);
router.delete('/:id', authenticate, reviewsController.deleteReview);

module.exports = router;
