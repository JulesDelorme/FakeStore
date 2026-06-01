const prisma = require('../prisma/client');

exports.getAllProducts = async (req, res) => {
    try {
        const { q, category, minPrice, maxPrice, inStock, sort, order } = req.query;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 12));

        const where = {};

        if (q && typeof q === 'string') {
            const search = q.toLowerCase().trim();
            where.OR = [
                { name: { contains: search } },
                { description: { contains: search } },
            ];
        }
        if (category && typeof category === 'string') {
            where.category = category;
        }
        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price.gte = parseFloat(minPrice);
            if (maxPrice) where.price.lte = parseFloat(maxPrice);
        }
        if (inStock === 'true') {
            where.stock = { gt: 0 };
        }

        let orderBy = [{ priority: 'desc' }, { createdAt: 'desc' }];
        if (sort === 'price') orderBy = [{ price: order === 'desc' ? 'desc' : 'asc' }];
        else if (sort === 'name') orderBy = [{ name: order === 'desc' ? 'desc' : 'asc' }];
        else if (sort === 'newest') orderBy = [{ createdAt: order === 'desc' ? 'desc' : 'asc' }];

        const total = await prisma.product.count({ where });
        const totalPages = Math.ceil(total / limit);
        let products = await prisma.product.findMany({
            where,
            orderBy,
            skip: (page - 1) * limit,
            take: limit,
        });

        // Sort search results by match quality: exact > startsWith > contains
        if (q && typeof q === 'string') {
            const search = q.toLowerCase().trim();
            const rank = (name) => {
                const n = name.toLowerCase();
                if (n === search) return 0;
                if (n.startsWith(search)) return 1;
                return 2;
            };
            products = [...products].sort((a, b) => rank(a.name) - rank(b.name));
        }

        res.json({ products, pagination: { page, limit, total, totalPages } });
    } catch (err) {
        console.error('Products error:', err.message);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
};

exports.getProductById = async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid product ID' });

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const similar = await prisma.product.findMany({
        where: { category: product.category, id: { not: id }, stock: { gt: 0 } },
        take: 6,
        orderBy: { priority: 'desc' },
    });

    res.json({ ...product, similar });
};

exports.getRecommendations = async (req, res) => {
    const historyParam = req.query.history || '';
    const viewedIds = historyParam.split(',').map(Number).filter(n => !isNaN(n) && n > 0);

    if (viewedIds.length === 0) {
        const products = await prisma.product.findMany({
            where: { priority: { gt: 0 } },
            orderBy: { priority: 'desc' },
            take: 4,
        });
        return res.json(products);
    }

    const viewed = await prisma.product.findMany({ where: { id: { in: viewedIds } } });
    const catFreq = {};
    viewed.forEach(p => { catFreq[p.category] = (catFreq[p.category] || 0) + 1; });
    const topCat = Object.entries(catFreq).sort((a, b) => b[1] - a[1])[0]?.[0];

    const recs = await prisma.product.findMany({
        where: { category: topCat, id: { notIn: viewedIds }, stock: { gt: 0 } },
        take: 4,
        orderBy: { priority: 'desc' },
    });

    if (recs.length < 4) {
        const fill = await prisma.product.findMany({
            where: { id: { notIn: [...viewedIds, ...recs.map(r => r.id)] } },
            take: 4 - recs.length,
        });
        return res.json([...recs, ...fill]);
    }
    res.json(recs);
};

exports.createProduct = async (req, res) => {
    try {
        const { name, description, price, stock, category, image, priority } = req.body;
        if (!name || !description || price == null || stock == null || !category) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const product = await prisma.product.create({
            data: {
                name: String(name),
                description: String(description),
                price: parseFloat(price),
                stock: parseInt(stock),
                category: String(category),
                image: image || null,
                priority: parseInt(priority) || 0,
            },
        });
        res.status(201).json(product);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create product' });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

        const { name, description, price, stock, category, image, priority } = req.body;
        const product = await prisma.product.update({
            where: { id },
            data: {
                ...(name != null && { name: String(name) }),
                ...(description != null && { description: String(description) }),
                ...(price != null && { price: parseFloat(price) }),
                ...(stock != null && { stock: parseInt(stock) }),
                ...(category != null && { category: String(category) }),
                ...(image !== undefined && { image: image || null }),
                ...(priority != null && { priority: parseInt(priority) }),
            },
        });
        res.json(product);
    } catch (err) {
        if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' });
        console.error(err);
        res.status(500).json({ error: 'Failed to update product' });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
        await prisma.product.delete({ where: { id } });
        res.json({ success: true });
    } catch (err) {
        if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' });
        res.status(500).json({ error: 'Failed to delete product' });
    }
};
