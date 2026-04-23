const prisma = require('../prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isValidEmail, isValidString, sanitize } = require('../middleware/validate');

exports.register = async (req, res) => {
    try {
        const { email, name, password } = req.body;

        // Input validation
        if (!isValidEmail(email)) {
            return res.status(400).json({ error: 'Invalid email address.' });
        }
        if (!isValidString(name, { min: 2, max: 50 })) {
            return res.status(400).json({ error: 'Name must be between 2 and 50 characters.' });
        }
        if (!isValidString(password, { min: 6, max: 128 })) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        const sanitizedName = sanitize(name);
        const sanitizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({ where: { email: sanitizedEmail } });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                email: sanitizedEmail,
                name: sanitizedName,
                password: hashedPassword,
                role: 'USER'
            }
        });

        const token = jwt.sign({ userId: newUser.id, role: newUser.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
        res.json({ token, user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role } });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Input validation
        if (!isValidEmail(email)) {
            return res.status(400).json({ error: 'Invalid email address.' });
        }
        if (!isValidString(password, { min: 1 })) {
            return res.status(400).json({ error: 'Password is required.' });
        }

        const sanitizedEmail = email.trim().toLowerCase();
        const user = await prisma.user.findUnique({ where: { email: sanitizedEmail } });

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};
