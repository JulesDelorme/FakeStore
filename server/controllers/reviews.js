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
    // userId and userName are taken from the verified JWT — not the request body
    const { productId, rating, comment } = req.body;
    const userId = req.user.userId;

    if (!isValidNumber(rating, { min: 1, max: 5 })) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }
    if (!isValidString(comment, { min: 3, max: 1000 })) {
        return res.status(400).json({ error: 'Comment must be between 3 and 1000 characters.' });
    }
    if (!productId || isNaN(parseInt(productId))) {
        return res.status(400).json({ error: 'Valid product ID is required.' });
    }

    // Prevent duplicate review on the same product
    const existing = await prisma.review.findFirst({
        where: { productId: parseInt(productId), userId },
    });
    if (existing) {
        return res.status(409).json({ error: 'Vous avez déjà laissé un avis pour ce produit.' });
    }

    // Resolve the user's real name from the DB — never trust the body
    const author = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });

    const review = await prisma.review.create({
        data: {
            productId: parseInt(productId),
            userId,
            userName: author?.name || 'Client',
            rating: parseInt(rating),
            comment: sanitize(comment),
        },
    });

    res.status(201).json({ ...review, date: review.createdAt.toISOString() });
};

exports.updateReview = async (req, res) => {
    const id = parseInt(req.params.id);
    const { rating, comment } = req.body;
    const userId = req.user.userId;

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return res.status(404).json({ error: 'Avis introuvable.' });
    if (review.userId !== userId) return res.status(403).json({ error: 'Vous ne pouvez modifier que vos propres avis.' });

    if (rating !== undefined && !isValidNumber(rating, { min: 1, max: 5 })) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }
    if (comment !== undefined && !isValidString(comment, { min: 3, max: 1000 })) {
        return res.status(400).json({ error: 'Comment must be between 3 and 1000 characters.' });
    }

    const updated = await prisma.review.update({
        where: { id },
        data: {
            ...(rating !== undefined && { rating: parseInt(rating) }),
            ...(comment !== undefined && { comment: sanitize(comment) }),
        },
    });
    res.json({ ...updated, date: updated.createdAt.toISOString() });
};

exports.deleteReview = async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = req.user.userId;

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return res.status(404).json({ error: 'Avis introuvable.' });

    // Users can delete their own reviews; admins can delete any review
    if (review.userId !== userId && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Vous ne pouvez supprimer que vos propres avis.' });
    }

    await prisma.review.delete({ where: { id } });
    res.json({ message: 'Avis supprimé.' });
};
