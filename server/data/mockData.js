const bcrypt = require('bcryptjs');

const USERS = [];
const ORDERS = [];
const MESSAGES = [];
const ERRORS = [];
const SUBSCRIBERS = [];
const REVIEWS = [];

// Pre-populate some reviews
REVIEWS.push(
    { id: 1, productId: 1, userId: 2, userName: 'Jean Dupont', rating: 5, comment: 'Excellent fauteuil, très confortable.', date: new Date().toISOString() },
    { id: 2, productId: 1, userId: 99, userName: 'Sophie Martin', rating: 4, comment: 'Bonne qualité mais livraison un peu longue.', date: new Date().toISOString() }
);

// Pre-populate users with hashed passwords (sync hash for demo data only)
USERS.push(
    { id: 1, email: 'admin@althea.com', password: bcrypt.hashSync('admin123', 10), name: 'Admin User', role: 'ADMIN' },
    { id: 2, email: 'client@demo.com', password: bcrypt.hashSync('client123', 10), name: 'Jean Dupont', role: 'USER' }
);

ORDERS.push(
    {
        id: 101,
        userId: 2,
        items: [{ id: 1, name: 'Fauteuil Médical', price: 1250, quantity: 1 }],
        total: 1250,
        status: 'Processing',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        shippingAddress: { firstName: 'Jean', lastName: 'Dupont', city: 'Paris' }
    },
    {
        id: 102,
        userId: 2,
        items: [{ id: 14, name: 'Gel Hydroalcoolique', price: 85, quantity: 10 }],
        total: 850,
        status: 'Delivered',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        shippingAddress: { firstName: 'Marie', lastName: 'Curie', city: 'Lyon' }
    }
);

MESSAGES.push(
    { id: 1, email: 'contact@hospital.com', subject: 'Devis Gros Volume', message: 'Bonjour, nous souhaitons commander 50 lits.', timestamp: new Date().toISOString(), read: false }
);

module.exports = {
    USERS,
    ORDERS,
    MESSAGES,
    ERRORS,
    SUBSCRIBERS,
    REVIEWS
};
