const prisma = require('../prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isValidEmail, isValidString, sanitize } = require('../middleware/validate');
const { sendWelcome } = require('../services/email');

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

        // Send welcome email (non-blocking)
        sendWelcome({ name: newUser.name, email: newUser.email });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { name, email, password, currentPassword } = req.body;
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const updates = {};
        if (name && isValidString(name, { min: 2, max: 50 })) updates.name = sanitize(name);
        if (email && isValidEmail(email)) {
            const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
            if (existing && existing.id !== userId) return res.status(400).json({ error: 'Email already in use' });
            updates.email = email.toLowerCase();
        }
        if (password) {
            if (!currentPassword) return res.status(400).json({ error: 'Current password required' });
            const ok = await bcrypt.compare(currentPassword, user.password);
            if (!ok) return res.status(401).json({ error: 'Incorrect current password' });
            if (!isValidString(password, { min: 6 })) return res.status(400).json({ error: 'New password too short' });
            updates.password = await bcrypt.hash(password, 10);
        }
        if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'Nothing to update' });

        const updated = await prisma.user.update({ where: { id: userId }, data: updates });
        res.json({ id: updated.id, email: updated.email, name: updated.name, role: updated.role });
    } catch (err) {
        console.error('Update profile error:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.getAddresses = async (req, res) => {
    const addresses = await prisma.address.findMany({ where: { userId: req.user.userId }, orderBy: { createdAt: 'desc' } });
    res.json(addresses);
};

exports.addAddress = async (req, res) => {
    try {
        const { firstName, lastName, street, address2, city, region, zip, country, phone } = req.body;
        if (!street || !city || !zip) return res.status(400).json({ error: 'Street, city and zip are required' });
        const addr = await prisma.address.create({
            data: { userId: req.user.userId, firstName: firstName || '', lastName: lastName || '', street, address2: address2 || '', city, region: region || '', zip, country: country || 'France', phone: phone || '' },
        });
        res.status(201).json(addr);
    } catch (err) {
        res.status(500).json({ error: 'Failed to add address' });
    }
};

exports.deleteAddress = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const addr = await prisma.address.findUnique({ where: { id } });
        if (!addr || addr.userId !== req.user.userId) return res.status(404).json({ error: 'Address not found' });
        await prisma.address.delete({ where: { id } });
        res.json({ success: true });
    } catch {
        res.status(500).json({ error: 'Failed to delete address' });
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
