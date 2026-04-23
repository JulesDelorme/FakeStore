const { MESSAGES } = require('../data/mockData');
const { isValidEmail, isValidString, sanitize } = require('../middleware/validate');

exports.saveMessage = async (req, res) => {
    const { email, subject, message } = req.body;

    // Input validation
    if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'A valid email is required.' });
    }
    if (!isValidString(message, { min: 5, max: 2000 })) {
        return res.status(400).json({ error: 'Message must be between 5 and 2000 characters.' });
    }
    if (subject && !isValidString(subject, { max: 200 })) {
        return res.status(400).json({ error: 'Subject must be less than 200 characters.' });
    }

    const newMessage = {
        id: MESSAGES.length > 0 ? Math.max(...MESSAGES.map(m => m.id)) + 1 : 1,
        email: sanitize(email.trim()),
        subject: subject ? sanitize(subject) : '',
        message: sanitize(message),
        timestamp: new Date().toISOString(),
        read: false
    };

    MESSAGES.push(newMessage);
    res.status(201).json({ success: true, message: 'Message sent' });
};
