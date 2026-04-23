const { REVIEWS } = require('../data/mockData');
const { isValidString, isValidNumber, sanitize } = require('../middleware/validate');

exports.getProductReviews = async (req, res) => {
    const productId = parseInt(req.params.id);
    if (isNaN(productId)) return res.status(400).json({ error: 'Invalid product ID' });

    const reviews = REVIEWS.filter(r => r.productId === productId).reverse();
    res.json(reviews);
};

exports.addReview = async (req, res) => {
    const { productId, userId, userName, rating, comment } = req.body;

    // Input validation
    if (!isValidNumber(rating, { min: 1, max: 5 })) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }
    if (!isValidString(comment, { min: 3, max: 1000 })) {
        return res.status(400).json({ error: 'Comment must be between 3 and 1000 characters.' });
    }
    if (!productId || isNaN(parseInt(productId))) {
        return res.status(400).json({ error: 'Valid product ID is required.' });
    }

    const newReview = {
        id: REVIEWS.length > 0 ? Math.max(...REVIEWS.map(r => r.id)) + 1 : 1,
        productId: parseInt(productId),
        userId: userId || null,
        userName: userName ? sanitize(userName) : 'Anonymous',
        rating: parseInt(rating),
        comment: sanitize(comment),
        date: new Date().toISOString()
    };

    REVIEWS.push(newReview);
    res.status(201).json(newReview);
};
