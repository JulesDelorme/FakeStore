const rateLimit = require('express-rate-limit');

const isDev = process.env.NODE_ENV === 'development';

// General API rate limiter — relaxed in dev, strict in prod
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isDev ? 500 : 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests from this IP, please try again later.' },
});

// Auth endpoints — 10 attempts/15 min in prod (brute-force protection), relaxed in dev
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isDev ? 100 : 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many login attempts, please try again later.' },
});

// Strict limiter for payment — 5 attempts per 15 minutes
const paymentLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many payment attempts, please try again later.' },
});

// Contact / newsletter — 5 per hour to prevent spam
const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many messages sent, please try again later.' },
});

module.exports = { apiLimiter, authLimiter, paymentLimiter, contactLimiter };
