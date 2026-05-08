const prisma = require('../prisma/client');
const { isValidEmail, isValidString, sanitize } = require('../middleware/validate');

exports.saveMessage = async (req, res) => {
    const { email, subject, message } = req.body;

    if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'A valid email is required.' });
    }
    if (!isValidString(message, { min: 5, max: 2000 })) {
        return res.status(400).json({ error: 'Message must be between 5 and 2000 characters.' });
    }
    if (subject && !isValidString(subject, { max: 200 })) {
        return res.status(400).json({ error: 'Subject must be less than 200 characters.' });
    }

    await prisma.contactMessage.create({
        data: {
            email: sanitize(email.trim()),
            subject: subject ? sanitize(subject) : '',
            message: sanitize(message),
        },
    });

    res.status(201).json({ success: true, message: 'Message sent' });
};
