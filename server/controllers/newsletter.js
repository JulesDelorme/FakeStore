const { SUBSCRIBERS } = require('../data/mockData');

exports.subscribe = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'Email required' });
    }

    if (!SUBSCRIBERS.includes(email)) {
        SUBSCRIBERS.push(email);
    }

    res.json({ success: true, message: 'Subscribed' });
};
