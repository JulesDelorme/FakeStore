const prisma = require('../prisma/client');
const { isValidString, isValidNumber, sanitize } = require('../middleware/validate');

exports.getProductReviews = async (req, res) => {
    const productId = parseInt(req.params.id);
    if (isNaN(productId)) return res.status(400).json({ error: 'Invalid product ID' });

    const reviews = await prisma.review.findMany({
        where: { productId },
        orderBy: { createdAt: 'desc' },
    });

    res.json(reviews.map(r => ({ ...r, date: r.createdAt.toISOString() })));
};

exports.addReview = async (req, res) => {
    const { productId, userId, userName, rating, comment } = req.body;

    if (!isValidNumber(rating, { min: 1, max: 5 })) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }
    if (!isValidString(comment, { min: 3, max: 1000 })) {
        return res.status(400).json({ error: 'Comment must be between 3 and 1000 characters.' });
    }
    if (!productId || isNaN(parseInt(productId))) {
        return res.status(400).json({ error: 'Valid product ID is required.' });
    }

    const review = await prisma.review.create({
        data: {
            productId: parseInt(productId),
            userId: userId ? parseInt(userId) : null,
            userName: userName ? sanitize(userName) : 'Anonymous',
            rating: parseInt(rating),
            comment: sanitize(comment),
        },
    });

    res.status(201).json({ ...review, date: review.createdAt.toISOString() });
};
