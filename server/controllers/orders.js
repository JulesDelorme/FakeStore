const { ORDERS } = require('../data/mockData');

exports.createOrder = async (req, res) => {
    try {
        const { userId, items, total, shippingAddress } = req.body;

        const maxId = ORDERS.length > 0 ? Math.max(...ORDERS.map(o => o.id)) : 0;
        const newOrder = {
            id: maxId + 1,
            userId: userId || null, // Can be null for guest? For now assume logged in for history
            items,
            total,
            shippingAddress,
            status: 'Processing',
            createdAt: new Date()
        };

        ORDERS.push(newOrder);
        res.status(201).json(newOrder);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create order' });
    }
};

exports.getUserOrders = async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const userOrders = ORDERS.filter(o => o.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
        res.json(userOrders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const orderId = parseInt(req.params.id);
        const order = ORDERS.find(o => o.id === orderId);

        if (!order) return res.status(404).json({ error: 'Order not found' });

        res.json(order);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
};
