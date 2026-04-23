const { SUBSCRIBERS } = require('../data/mockData');
const { isValidEmail } = require('../middleware/validate');

exports.subscribe = async (req, res) => {
    const { email } = req.body;

    // Input validation
    if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'A valid email is required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check for duplicate and give feedback
    if (SUBSCRIBERS.includes(normalizedEmail)) {
        return res.json({ success: true, message: 'You are already subscribed.', alreadySubscribed: true });
    }

    SUBSCRIBERS.push(normalizedEmail);
    res.json({ success: true, message: 'Successfully subscribed!', alreadySubscribed: false });
};
