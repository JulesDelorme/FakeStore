const prisma = require('../prisma/client');
const { sendOrderStatusUpdate } = require('../services/email');

// ── DASHBOARD ──────────────────────────────────────────────────────────────

exports.getDashboardData = async (req, res) => {
    const [totalOrders, totalSalesResult, totalProducts] = await Promise.all([
        prisma.order.count(),
        prisma.order.aggregate({ _sum: { total: true } }),
        prisma.product.count(),
    ]);

    const totalSales = totalSalesResult._sum.total || 0;

    // Sales per day for the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentOrders = await prisma.order.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        include: { items: true },
        orderBy: { createdAt: 'asc' },
    });

    // Build daily sales map (last 7 days)
    const dailySales = {};
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        dailySales[key] = { date: key, revenue: 0, orders: 0 };
    }
    recentOrders.forEach(o => {
        const key = o.createdAt.toISOString().slice(0, 10);
        if (dailySales[key]) {
            dailySales[key].revenue += o.total;
            dailySales[key].orders += 1;
        }
    });

    // Sales by category (all time)
    const allOrderItems = await prisma.orderItem.findMany({
        include: { product: { select: { category: true } } },
    });
    const categorySales = {};
    allOrderItems.forEach(item => {
        const cat = item.product?.category || 'Autre';
        if (!categorySales[cat]) categorySales[cat] = { category: cat, revenue: 0, quantity: 0 };
        categorySales[cat].revenue += item.price * item.quantity;
        categorySales[cat].quantity += item.quantity;
    });

    // Top products
    const topProducts = await prisma.orderItem.groupBy({
        by: ['name'],
        _sum: { quantity: true, price: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
    });

    // Recent orders for display
    const latestOrders = await prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { items: true },
    });

    // Recent messages
    const recentMessages = await prisma.contactMessage.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
    });

    res.json({
        stats: { orders: totalOrders, sales: totalSales, products: totalProducts },
        dailySales: Object.values(dailySales),
        categorySales: Object.values(categorySales),
        topProducts: topProducts.map(p => ({
            name: p.name,
            quantity: p._sum.quantity,
            revenue: p._sum.price,
        })),
        recentOrders: latestOrders.map(o => ({
            ...o,
            shippingAddress: o.shippingAddress ? JSON.parse(o.shippingAddress) : null,
        })),
        recentMessages,
    });
};

// ── ORDERS ────────────────────────────────────────────────────────────────

exports.getAllOrders = async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));

    const [total, orders] = await Promise.all([
        prisma.order.count(),
        prisma.order.findMany({
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
            include: { items: true, user: { select: { name: true, email: true } } },
        }),
    ]);

    res.json({
        orders: orders.map(o => ({
            ...o,
            shippingAddress: o.shippingAddress ? JSON.parse(o.shippingAddress) : null,
        })),
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
};

exports.updateOrderStatus = async (req, res) => {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const validStatuses = ['Processing', 'Preparation', 'Shipped', 'Delivered', 'Cancelled'];

    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    try {
        const existing = await prisma.order.findUnique({
            where: { id },
            include: {
                user: { select: { name: true, email: true } },
                items: true,
            },
        });
        if (!existing) return res.status(404).json({ error: 'Order not found' });

        // If the admin cancels an order that was not already cancelled, restore stock atomically
        if (status === 'Cancelled' && existing.status !== 'Cancelled') {
            await prisma.$transaction(async (tx) => {
                await tx.order.update({ where: { id }, data: { status } });
                for (const item of existing.items) {
                    if (item.productId) {
                        await tx.product.update({
                            where: { id: item.productId },
                            data: { stock: { increment: item.quantity } },
                        });
                    }
                }
            });
        } else {
            await prisma.order.update({ where: { id }, data: { status } });
        }

        const updated = await prisma.order.findUnique({ where: { id } });
        res.json(updated);

        // Send status-change email (non-blocking, skip 'Processing' — sent at order creation)
        if (status !== 'Processing' && status !== existing.status) {
            const addr = existing.shippingAddress ? JSON.parse(existing.shippingAddress) : {};
            const userEmail = existing.user?.email || addr.email;
            const userName = existing.user?.name || addr.firstName || 'Client';
            sendOrderStatusUpdate({ order: existing, userEmail, userName, newStatus: status });
        }
    } catch (err) {
        if (err.code === 'P2025') return res.status(404).json({ error: 'Order not found' });
        console.error('Update order status error:', err.message);
        res.status(500).json({ error: 'Failed to update order' });
    }
};

// ── MESSAGES ──────────────────────────────────────────────────────────────

exports.getAllMessages = async (req, res) => {
    const messages = await prisma.contactMessage.findMany({
        orderBy: { createdAt: 'desc' },
    });
    res.json(messages);
};

exports.markMessageRead = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const msg = await prisma.contactMessage.update({ where: { id }, data: { read: true } });
        res.json(msg);
    } catch {
        res.status(404).json({ error: 'Message not found' });
    }
};

// ── PRODUCTS CRUD ─────────────────────────────────────────────────────────

exports.getAdminProducts = async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const { sort = 'createdAt', order = 'desc', q } = req.query;

    const where = q ? { OR: [{ name: { contains: q } }, { category: { contains: q } }] } : {};

    const validSort = ['name', 'price', 'stock', 'priority', 'createdAt', 'category'];
    const sortField = validSort.includes(sort) ? sort : 'createdAt';

    const [total, products] = await Promise.all([
        prisma.product.count({ where }),
        prisma.product.findMany({
            where,
            orderBy: { [sortField]: order === 'asc' ? 'asc' : 'desc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
    ]);

    res.json({ products, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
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
        res.status(500).json({ error: 'Failed to create product' });
    }
};

exports.updateProduct = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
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
        res.status(500).json({ error: 'Failed to update product' });
    }
};

exports.deleteProduct = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await prisma.product.delete({ where: { id } });
        res.json({ success: true });
    } catch (err) {
        if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' });
        res.status(500).json({ error: 'Failed to delete product' });
    }
};

// ── USERS ─────────────────────────────────────────────────────────────────

exports.deleteOrder = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
        await prisma.orderItem.deleteMany({ where: { orderId: id } });
        await prisma.order.delete({ where: { id } });
        res.json({ success: true });
    } catch (err) {
        if (err.code === 'P2025') return res.status(404).json({ error: 'Order not found' });
        res.status(500).json({ error: 'Failed to delete order' });
    }
};

exports.getAllUsers = async (req, res) => {
    const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
    });
    res.json(users);
};
