const { ORDERS, USERS, MESSAGES, ERRORS, SUBSCRIBERS } = require('../data/mockData');
const { MOCKED_PRODUCTS } = require('./products'); // Access product list to calc stats if possible, or we just count sold items from ORDERS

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
            products: totalItemsSold, // Or distinct products count
            orders: totalOrders,
            sales: totalSales
        },
        recentOrders: ORDERS.slice(-5).reverse(),
        recentMessages: MESSAGES.slice(-5).reverse(),
        recentErrors: ERRORS.slice(-5).reverse()
    });
};

// ORDER MANAGEMENT
exports.getAllOrders = async (req, res) => {
    res.json(ORDERS.reverse());
};

exports.updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const order = ORDERS.find(o => o.id == id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    order.status = status;
    res.json(order);
};

// MESSAGES
exports.getAllMessages = async (req, res) => {
    res.json(MESSAGES.reverse());
};

// LOGS
exports.getErrorLogs = async (req, res) => {
    res.json(ERRORS.reverse());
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
