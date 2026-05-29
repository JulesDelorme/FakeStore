const jwt = require('jsonwebtoken');

/**
 * Middleware that verifies the JWT token from the Authorization header.
 * Attaches the decoded user payload (userId, role) to `req.user`.
 */
function authenticate(req, res, next) {
    // Prefer httpOnly cookie; fall back to Bearer header (for tests and API clients)
    const token = req.cookies?.token || (
        req.headers.authorization?.startsWith('Bearer ')
            ? req.headers.authorization.split(' ')[1]
            : null
    );

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded; // { userId, role, iat, exp }
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired. Please log in again.' });
        }
        return res.status(401).json({ error: 'Invalid token.' });
    }
}

/**
 * Middleware that checks if the authenticated user has the ADMIN role.
 * Must be used AFTER the `authenticate` middleware.
 */
function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }
    next();
}

module.exports = { authenticate, requireAdmin };
