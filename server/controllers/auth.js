const { USERS } = require('../data/mockData');

const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        const { email, name, password } = req.body;

        if (USERS.find(u => u.email === email)) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const newUser = {
            id: USERS.length + 1,
            email,
            name,
            password, // In real app, hash this!
            role: 'USER'
        };

        USERS.push(newUser);

        const token = jwt.sign({ userId: newUser.id, role: newUser.role }, process.env.JWT_SECRET || 'secret');
        res.json({ token, user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = USERS.find(u => u.email === email && u.password === password);

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'secret');
        res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
