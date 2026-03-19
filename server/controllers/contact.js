const { MESSAGES } = require('../data/mockData');

exports.saveMessage = async (req, res) => {
    const { email, subject, message } = req.body;

    if (!email || !message) {
        return res.status(400).json({ error: 'Email and Message are required' });
    }

    const newMessage = {
        id: MESSAGES.length + 1,
        email,
        subject,
        message,
        timestamp: new Date().toISOString(),
        read: false
    };

    MESSAGES.push(newMessage);
    res.status(201).json({ success: true, message: 'Message sent' });
};
