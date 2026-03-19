const express = require('express');
const router = express.Router();
const reviewsController = require('../controllers/reviews');

router.get('/:id', reviewsController.getProductReviews);
router.post('/', reviewsController.addReview);

module.exports = router;
