const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const path = require('path');

const app = express();

app.use(helmet());

// CORS — restrict to known origins
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
}));

app.use(cookieParser());
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// Serve uploaded images as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rate limiters — disabled only in test (Jest), always active in dev and prod
const isTest = process.env.NODE_ENV === 'test';
const noop = (_req, _res, next) => next();

let apiLimiter, authLimiter, paymentLimiter, contactLimiter;
if (isTest) {
    apiLimiter = noop;
    authLimiter = noop;
    paymentLimiter = noop;
    contactLimiter = noop;
} else {
    const limiters = require('./middleware/rateLimiter');
    apiLimiter = limiters.apiLimiter;
    authLimiter = limiters.authLimiter;
    paymentLimiter = limiters.paymentLimiter;
    contactLimiter = limiters.contactLimiter;
}

// Global rate limiter on all API routes
app.use('/api', apiLimiter);

app.get('/', (_req, res) => {
    res.send('Althea Systems API is running');
});

// Routes with specific rate limiters where needed
app.use('/api/products', require('./routes/products'));
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/contact', contactLimiter, require('./routes/contact'));
app.use('/api/newsletter', contactLimiter, require('./routes/newsletter'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/payment', paymentLimiter, require('./routes/payment'));
app.use('/api/carousel', require('./routes/carousel'));

// Global error handler — catches unhandled errors from routes
app.use((err, _req, res, _next) => {
    console.error('Unhandled error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
