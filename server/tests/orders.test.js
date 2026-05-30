const request = require('supertest');
const app = require('../app');
const { prisma, cleanDatabase, createUser, createProduct } = require('./helpers');

let userToken;
let userId;
let productId;
let createdOrderId;

beforeAll(async () => {
    await cleanDatabase();

    const { user, token } = await createUser({
        email: 'orders-user@test.com',
        name: 'Orders User',
        password: 'pass123',
    });
    userToken = token;
    userId = user.id;

    const product = await createProduct({
        name: 'Order Product',
        description: 'Product used in order tests',
        price: 99.99,
        stock: 50,
        category: 'Test',
    });
    productId = product.id;
});

afterAll(async () => {
    await prisma.$disconnect();
});

// ── POST /api/orders ────────────────────────────────────────────────────────

describe('POST /api/orders', () => {
    test('201 creates order — userId taken from token, not body', async () => {
        const res = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
                // userId intentionally omitted from body — server must use token
                total: 199.98,
                shippingAddress: {
                    firstName: 'Jean',
                    lastName: 'Dupont',
                    address: '12 Rue de la Paix',
                    city: 'Paris',
                    zipCode: '75001',
                    email: 'jean.dupont@test.com',
                },
                items: [
                    { id: productId, name: 'Order Product', quantity: 2, price: 99.99 },
                ],
            });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.total).toBe(199.98);
        expect(res.body.status).toBe('Processing');
        expect(res.body.userId).toBe(userId); // must equal the token owner
        expect(Array.isArray(res.body.items)).toBe(true);
        expect(res.body.items).toHaveLength(1);
        expect(res.body.items[0]).toMatchObject({
            name: 'Order Product',
            quantity: 2,
            price: 99.99,
        });

        createdOrderId = res.body.id;
    });

    test('400 when items array is empty', async () => {
        const res = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ total: 0, items: [] });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/at least one item/i);
    });

    test('400 when items is missing', async () => {
        const res = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ total: 50 });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/at least one item/i);
    });

    test('401 without JWT token', async () => {
        const res = await request(app)
            .post('/api/orders')
            .send({
                total: 99.99,
                items: [{ id: productId, name: 'Order Product', quantity: 1, price: 99.99 }],
            });

        expect(res.status).toBe(401);
    });
});

// ── GET /api/orders/user/:userId ────────────────────────────────────────────

describe('GET /api/orders/user/:userId', () => {
    test('200 returns the user\'s orders as an array', async () => {
        const res = await request(app)
            .get(`/api/orders/user/${userId}`)
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0]).toHaveProperty('items');
        expect(res.body[0]).toHaveProperty('status');
    });

    test('200 returns empty array for user with no orders', async () => {
        const { user: emptyUser, token: emptyToken } = await createUser({
            email: 'no-orders@test.com',
            name: 'No Orders',
            password: 'pass123',
        });

        const res = await request(app)
            .get(`/api/orders/user/${emptyUser.id}`)
            .set('Authorization', `Bearer ${emptyToken}`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(0);
    });

    test('403 IDOR — user cannot read another user\'s orders', async () => {
        const { user: otherUser } = await createUser({
            email: 'other-orders@test.com',
            name: 'Other User',
            password: 'pass123',
        });

        const res = await request(app)
            .get(`/api/orders/user/${otherUser.id}`)
            .set('Authorization', `Bearer ${userToken}`); // userToken != otherUser

        expect(res.status).toBe(403);
        expect(res.body.error).toMatch(/access denied/i);
    });
});

// ── GET /api/orders/:id ─────────────────────────────────────────────────────

describe('GET /api/orders/:id', () => {
    test('200 returns order detail with items', async () => {
        const res = await request(app)
            .get(`/api/orders/${createdOrderId}`)
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(res.body.id).toBe(createdOrderId);
        expect(res.body.total).toBe(199.98);
        expect(Array.isArray(res.body.items)).toBe(true);
        expect(res.body.items[0].name).toBe('Order Product');
    });

    test('shippingAddress is returned as parsed object (not string)', async () => {
        const res = await request(app)
            .get(`/api/orders/${createdOrderId}`)
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(typeof res.body.shippingAddress).toBe('object');
        expect(res.body.shippingAddress).toMatchObject({ city: 'Paris' });
    });

    test('404 for a nonexistent order ID', async () => {
        const res = await request(app)
            .get('/api/orders/999999')
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.status).toBe(404);
        expect(res.body.error).toMatch(/not found/i);
    });
});

// ── GET /api/orders/:id/invoice ─────────────────────────────────────────────

describe('GET /api/orders/:id/invoice', () => {
    test('200 returns a PDF binary (content-type: application/pdf)', async () => {
        const res = await request(app)
            .get(`/api/orders/${createdOrderId}/invoice`)
            .set('Authorization', `Bearer ${userToken}`)
            .buffer(true)
            .parse((res, callback) => {
                const chunks = [];
                res.on('data', chunk => chunks.push(chunk));
                res.on('end', () => callback(null, Buffer.concat(chunks)));
            });

        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/application\/pdf/);
        // PDF magic bytes: %PDF
        expect(res.body.slice(0, 4).toString()).toBe('%PDF');
    });

    test('401 without token', async () => {
        const res = await request(app)
            .get(`/api/orders/${createdOrderId}/invoice`);

        expect(res.status).toBe(401);
    });
});
