const { REVIEWS } = require('../data/mockData');

exports.getProductReviews = async (req, res) => {
    const productId = parseInt(req.params.id);
    const reviews = REVIEWS.filter(r => r.productId === productId).reverse();
    res.json(reviews);
};

exports.addReview = async (req, res) => {
    const { productId, userId, userName, rating, comment } = req.body;

    if (!rating || !comment) {
        return res.status(400).json({ error: 'Rating and Comment required' });
    }

    const newReview = {
        id: REVIEWS.length + 1,
        productId: parseInt(productId),
        userId,
        userName,
        rating: parseInt(rating),
        comment,
        date: new Date().toISOString()
    };

    REVIEWS.push(newReview);
    res.status(201).json(newReview);
};
