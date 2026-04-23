const { PRODUCTS } = require('../data/products');

/**
 * GET /api/products
 * Supports: ?q=search, ?category=, ?minPrice=, ?maxPrice=, ?page=1, ?limit=12
 */
exports.getAllProducts = async (req, res) => {
    try {
        const { q, category, minPrice, maxPrice } = req.query;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 12));

        let results = [...PRODUCTS];

        // Search filter
        if (q && typeof q === 'string') {
            const search = q.toLowerCase().trim();
            results = results.filter(p => p.name.toLowerCase().includes(search));
        }

        // Category filter
        if (category && typeof category === 'string') {
            results = results.filter(p => p.category === category);
        }

        // Price range filters
        if (minPrice) {
            const min = parseFloat(minPrice);
            if (!isNaN(min)) results = results.filter(p => p.price >= min);
        }
        if (maxPrice) {
            const max = parseFloat(maxPrice);
            if (!isNaN(max)) results = results.filter(p => p.price <= max);
        }

        // Pagination
        const total = results.length;
        const totalPages = Math.ceil(total / limit);
        const offset = (page - 1) * limit;
        const paginated = results.slice(offset, offset + limit);

        res.json({
            products: paginated,
            pagination: {
                page,
                limit,
                total,
                totalPages,
            },
        });
    } catch (err) {
        console.error('Products error:', err.message);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
};

/**
 * GET /api/products/:id
 * Returns the product + up to 4 similar products from the same category.
 */
exports.getProductById = async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid product ID' });

    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // Similar products from the same category
    const similar = PRODUCTS
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    res.json({ ...product, similar });
};

/**
 * GET /api/products/recommendations?history=1,2,3
 * Returns up to 4 recommended products based on browsing history.
 */
exports.getRecommendations = async (req, res) => {
    const historyParam = req.query.history || '';
    const viewedIds = historyParam.split(',').map(Number).filter(n => !isNaN(n));

    if (viewedIds.length === 0) {
        // Fallback: Return priority items
        return res.json(PRODUCTS.filter(p => p.priority > 0).slice(0, 4));
    }

    // Find most viewed category
    const viewedProducts = PRODUCTS.filter(p => viewedIds.includes(p.id));
    const categories = viewedProducts.map(p => p.category);

    if (categories.length === 0) {
        return res.json(PRODUCTS.filter(p => p.priority > 0).slice(0, 4));
    }

    const frequency = {};
    let maxFreq = 0;
    let mostViewedCategory = categories[0];

    categories.forEach(cat => {
        frequency[cat] = (frequency[cat] || 0) + 1;
        if (frequency[cat] > maxFreq) {
            maxFreq = frequency[cat];
            mostViewedCategory = cat;
        }
    });

    // Recommend products from the most viewed category, excluding already viewed ones
    let recommendations = PRODUCTS
        .filter(p => p.category === mostViewedCategory && !viewedIds.includes(p.id));

    // If not enough, fill with others
    if (recommendations.length < 4) {
        const others = PRODUCTS.filter(p => !viewedIds.includes(p.id) && p.category !== mostViewedCategory);
        recommendations = [...recommendations, ...others];
    }

    res.json(recommendations.slice(0, 4));
};
