const { ORDERS, MESSAGES, ERRORS } = require('../data/mockData');
const { PRODUCTS } = require('../data/products');

exports.getDashboardData = async (req, res) => {
    // Calculate Stats
    const totalSales = ORDERS.reduce((acc, order) => acc + (order.total || 0), 0);
    const totalOrders = ORDERS.length;

    // Count total items sold
    const totalItemsSold = ORDERS.reduce((acc, order) => {
        return acc + order.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    }, 0);

    res.json({
        stats: {
            products: totalItemsSold,
            orders: totalOrders,
            sales: totalSales
        },
        recentOrders: [...ORDERS].slice(-5).reverse(),
        recentMessages: [...MESSAGES].slice(-5).reverse(),
        recentErrors: [...ERRORS].slice(-5).reverse()
    });
};

// ORDER MANAGEMENT
exports.getAllOrders = async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));

    const sorted = [...ORDERS].reverse();
    const total = sorted.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;

    res.json({
        orders: sorted.slice(offset, offset + limit),
        pagination: { page, limit, total, totalPages },
    });
};

exports.updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({
            error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
        });
    }

    const order = ORDERS.find(o => o.id == id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    order.status = status;
    res.json(order);
};

// MESSAGES
exports.getAllMessages = async (req, res) => {
    res.json([...MESSAGES].reverse());
};

// LOGS
exports.getErrorLogs = async (req, res) => {
    res.json([...ERRORS].reverse());
};

// SALES STATS BY ITEM
exports.getItemStats = async (req, res) => {
    const itemMap = {};

    ORDERS.forEach(order => {
        order.items.forEach(item => {
            if (!itemMap[item.name]) {
                itemMap[item.name] = { name: item.name, quantity: 0, revenue: 0 };
            }
            itemMap[item.name].quantity += item.quantity;
            itemMap[item.name].revenue += item.price * item.quantity;
        });
    });

    const stats = Object.values(itemMap).sort((a, b) => b.quantity - a.quantity);
    res.json(stats);
};
