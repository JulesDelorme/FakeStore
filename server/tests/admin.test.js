const request = require('supertest');
const app = require('../app');
const { prisma, cleanDatabase, createAdmin, createUser, createProduct } = require('./helpers');

let adminToken;
let userToken;
let orderId;
let messageId;

beforeAll(async () => {
    await cleanDatabase();

    // Create admin and regular user
    const { token: at } = await createAdmin({ email: 'admin-admin@test.com' });
    adminToken = at;

    const { user, token: ut } = await createUser({
        email: 'user-admin@test.com',
        name: 'Regular User',
        password: 'pass123',
    });
    userToken = ut;

    // Create a product
    const product = await createProduct({
        name: 'Admin Test Product',
        description: 'For admin tests',
        price: 250.00,
        stock: 30,
        category: 'Testing',
    });

    // Create an order directly in the DB
    const order = await prisma.order.create({
        data: {
            userId: user.id,
            total: 250.00,
            status: 'Processing',
            shippingAddress: JSON.stringify({ city: 'Paris', zipCode: '75001' }),
            items: {
                create: [{ productId: product.id, name: product.name, quantity: 1, price: product.price }],
            },
        },
        include: { items: true },
    });
    orderId = order.id;

    // Create a contact message
    const msg = await prisma.contactMessage.create({
        data: { email: 'contact@test.com', subject: 'Question', message: 'Hello, I have a question about my order.' },
    });
    messageId = msg.id;
});

afterAll(async () => {
    await prisma.$disconnect();
});

// ── GET /api/admin/dashboard ────────────────────────────────────────────────

describe('GET /api/admin/dashboard', () => {
    test('200 returns stats object with orders, sales, products', async () => {
        const res = await request(app)
            .get('/api/admin/dashboard')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('stats');
        expect(res.body.stats).toMatchObject({
            orders: expect.any(Number),
            sales: expect.any(Number),
            products: expect.any(Number),
        });
        expect(res.body.stats.orders).toBeGreaterThanOrEqual(1);
        expect(res.body.stats.products).toBeGreaterThanOrEqual(1);
    });

    test('200 response also includes dailySales, recentOrders, recentMessages', async () => {
        const res = await request(app)
            .get('/api/admin/dashboard')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.dailySales)).toBe(true);
        expect(res.body.dailySales).toHaveLength(7);
        expect(Array.isArray(res.body.recentOrders)).toBe(true);
        expect(Array.isArray(res.body.recentMessages)).toBe(true);
    });

    test('401 without token', async () => {
        const res = await request(app).get('/api/admin/dashboard');

        expect(res.status).toBe(401);
        expect(res.body).toHaveProperty('error');
    });

    test('403 for USER role (not admin)', async () => {
        const res = await request(app)
            .get('/api/admin/dashboard')
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.status).toBe(403);
        expect(res.body.error).toMatch(/admin/i);
    });
});

// ── GET /api/admin/orders ───────────────────────────────────────────────────

describe('GET /api/admin/orders', () => {
    test('200 returns paginated orders with pagination metadata', async () => {
        const res = await request(app)
            .get('/api/admin/orders')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.orders)).toBe(true);
        expect(res.body.orders.length).toBeGreaterThan(0);
        expect(res.body).toHaveProperty('pagination');
        expect(res.body.pagination).toMatchObject({
            page: 1,
            total: expect.any(Number),
        });
    });

    test('200 each order has user info, items, and status', async () => {
        const res = await request(app)
            .get('/api/admin/orders')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        const order = res.body.orders[0];
        expect(order).toHaveProperty('status');
        expect(order).toHaveProperty('items');
        expect(order).toHaveProperty('total');
    });
});

// ── PUT /api/admin/orders/:id ───────────────────────────────────────────────

describe('PUT /api/admin/orders/:id', () => {
    test('200 updates order status to Shipped', async () => {
        const res = await request(app)
            .put(`/api/admin/orders/${orderId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ status: 'Shipped' });

        expect(res.status).toBe(200);
        expect(res.body.status).toBe('Shipped');
        expect(res.body.id).toBe(orderId);
    });

    test('200 updates order status to Delivered', async () => {
        const res = await request(app)
            .put(`/api/admin/orders/${orderId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ status: 'Delivered' });

        expect(res.status).toBe(200);
        expect(res.body.status).toBe('Delivered');
    });

    test('400 invalid status value is rejected', async () => {
        const res = await request(app)
            .put(`/api/admin/orders/${orderId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ status: 'InvalidStatus' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/status must be one of/i);
    });

    test('400 missing status field', async () => {
        const res = await request(app)
            .put(`/api/admin/orders/${orderId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({});

        expect(res.status).toBe(400);
    });
});

// ── GET /api/admin/users ────────────────────────────────────────────────────

describe('GET /api/admin/users', () => {
    test('200 returns list of users with id, name, email, role, createdAt', async () => {
        const res = await request(app)
            .get('/api/admin/users')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThanOrEqual(2); // admin + regular user

        const user = res.body[0];
        expect(user).toHaveProperty('id');
        expect(user).toHaveProperty('name');
        expect(user).toHaveProperty('email');
        expect(user).toHaveProperty('role');
        expect(user).toHaveProperty('createdAt');
        // Password must NOT be exposed
        expect(user).not.toHaveProperty('password');
    });
});

// ── GET /api/admin/messages ─────────────────────────────────────────────────

describe('GET /api/admin/messages', () => {
    test('200 returns contact messages list', async () => {
        const res = await request(app)
            .get('/api/admin/messages')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThanOrEqual(1);

        const msg = res.body.find(m => m.id === messageId);
        expect(msg).toBeDefined();
        expect(msg.email).toBe('contact@test.com');
        expect(msg.subject).toBe('Question');
        expect(msg.read).toBe(false);
    });
});

// ── PUT /api/admin/messages/:id/read ────────────────────────────────────────

describe('PUT /api/admin/messages/:id/read', () => {
    test('200 marks a message as read', async () => {
        const res = await request(app)
            .put(`/api/admin/messages/${messageId}/read`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.read).toBe(true);
        expect(res.body.id).toBe(messageId);
    });

    test('404 for a nonexistent message ID', async () => {
        const res = await request(app)
            .put('/api/admin/messages/999999/read')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('error');
    });
});
