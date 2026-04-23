const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { apiLimiter, authLimiter, paymentLimiter, contactLimiter } = require('./middleware/rateLimiter');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// CORS — restrict to known origins
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
}));

app.use(express.json());

// Serve uploaded images as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Global rate limiter on all API routes
app.use('/api', apiLimiter);

app.get('/', (req, res) => {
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

// Global error handler — catches unhandled errors from routes
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
    console.log('SIGINT received. Shutting down gracefully...');
    server.close(() => process.exit(0));
});
