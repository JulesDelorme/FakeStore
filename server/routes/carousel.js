const express = require('express');
const router = express.Router();
const carouselController = require('../controllers/carousel');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/', carouselController.getActiveSlides);
router.get('/all', authenticate, requireAdmin, carouselController.getAllSlides);
router.post('/', authenticate, requireAdmin, carouselController.createSlide);
router.put('/:id', authenticate, requireAdmin, carouselController.updateSlide);
router.delete('/:id', authenticate, requireAdmin, carouselController.deleteSlide);

module.exports = router;
