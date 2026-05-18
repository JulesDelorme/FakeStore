const request = require('supertest');
const app = require('../app');
const { prisma, cleanDatabase, createAdmin, createUser, createProduct } = require('./helpers');

let adminToken;
let userToken;
let product1, product2, product3;

beforeAll(async () => {
    await cleanDatabase();

    const { token: at } = await createAdmin({ email: 'admin-products@test.com' });
    adminToken = at;

    const { token: ut } = await createUser({ email: 'user-products@test.com', name: 'User Products', password: 'pass123' });
    userToken = ut;

    // Create test products
    product1 = await createProduct({
        name: 'Alpha Stethoscope',
        description: 'Professional stethoscope',
        price: 150.00,
        stock: 20,
        category: 'Diagnostics',
        priority: 5,
    });

    product2 = await createProduct({
        name: 'Beta Monitor',
        description: 'Patient vital monitor',
        price: 800.00,
        stock: 5,
        category: 'Monitoring',
        priority: 3,
    });

    product3 = await createProduct({
        name: 'Gamma Scalpel',
        description: 'Surgical precision scalpel',
        price: 45.00,
        stock: 0,
        category: 'Diagnostics',
        priority: 1,
    });
});

afterAll(async () => {
    await prisma.$disconnect();
});

// ── GET /api/products ───────────────────────────────────────────────────────

describe('GET /api/products', () => {
    test('200 returns paginated products with pagination metadata', async () => {
        const res = await request(app).get('/api/products');

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('products');
        expect(res.body).toHaveProperty('pagination');
        expect(Array.isArray(res.body.products)).toBe(true);
        expect(res.body.products.length).toBeGreaterThan(0);
        expect(res.body.pagination).toMatchObject({
            page: 1,
            limit: expect.any(Number),
            total: expect.any(Number),
        });
    });

    test('200 filters products by category', async () => {
        const res = await request(app).get('/api/products?category=Diagnostics');

        expect(res.status).toBe(200);
        expect(res.body.products.every(p => p.category === 'Diagnostics')).toBe(true);
        expect(res.body.products.length).toBe(2);
    });

    test('200 searches products by name using q param', async () => {
        const res = await request(app).get('/api/products?q=stethoscope');

        expect(res.status).toBe(200);
        expect(res.body.products.length).toBeGreaterThan(0);
        expect(res.body.products[0].name.toLowerCase()).toContain('stethoscope');
    });

    test('200 sort by price ascending returns cheapest first', async () => {
        const res = await request(app).get('/api/products?sort=price&order=asc');

        expect(res.status).toBe(200);
        const prices = res.body.products.map(p => p.price);
        for (let i = 1; i < prices.length; i++) {
            expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
        }
    });

    test('200 pagination limits results', async () => {
        const res = await request(app).get('/api/products?limit=1&page=1');

        expect(res.status).toBe(200);
        expect(res.body.products).toHaveLength(1);
        expect(res.body.pagination.limit).toBe(1);
    });
});

// ── GET /api/products/recommendations ─────────────────────────────────────

describe('GET /api/products/recommendations', () => {
    test('200 returns an array of recommendations', async () => {
        const res = await request(app).get('/api/products/recommendations');

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    test('200 returns recommendations based on history param', async () => {
        const res = await request(app).get(`/api/products/recommendations?history=${product1.id}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});

// ── GET /api/products/:id ───────────────────────────────────────────────────

describe('GET /api/products/:id', () => {
    test('200 returns product with similar array', async () => {
        const res = await request(app).get(`/api/products/${product1.id}`);

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({
            id: product1.id,
            name: 'Alpha Stethoscope',
            price: 150.00,
            category: 'Diagnostics',
        });
        expect(Array.isArray(res.body.similar)).toBe(true);
    });

    test('similar array does not include the product itself', async () => {
        const res = await request(app).get(`/api/products/${product1.id}`);

        expect(res.status).toBe(200);
        const ids = res.body.similar.map(p => p.id);
        expect(ids).not.toContain(product1.id);
    });

    test('404 for a nonexistent product ID', async () => {
        const res = await request(app).get('/api/products/999999');

        expect(res.status).toBe(404);
        expect(res.body.error).toMatch(/not found/i);
    });
});

// ── POST /api/products (Admin only) ────────────────────────────────────────

describe('POST /api/products', () => {
    test('201 admin creates a product and returns it', async () => {
        const res = await request(app)
            .post('/api/products')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                name: 'New Defibrillator',
                description: 'Automated external defibrillator',
                price: 1200.00,
                stock: 10,
                category: 'Emergency',
                priority: 2,
            });

        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
            name: 'New Defibrillator',
            price: 1200.00,
            category: 'Emergency',
        });
        expect(res.body).toHaveProperty('id');
    });

    test('401 creating product without token', async () => {
        const res = await request(app)
            .post('/api/products')
            .send({ name: 'Stealth Product', description: 'Desc', price: 10, stock: 5, category: 'X' });

        expect(res.status).toBe(401);
    });

    test('403 USER role cannot create product', async () => {
        const res = await request(app)
            .post('/api/products')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ name: 'User Product', description: 'Desc', price: 10, stock: 5, category: 'X' });

        expect(res.status).toBe(403);
        expect(res.body.error).toMatch(/admin/i);
    });

    test('400 missing required field (name)', async () => {
        const res = await request(app)
            .post('/api/products')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ description: 'Missing name', price: 50, stock: 5, category: 'X' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/missing required fields/i);
    });

    test('400 missing required field (price)', async () => {
        const res = await request(app)
            .post('/api/products')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'No Price', description: 'No price product', stock: 5, category: 'X' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/missing required fields/i);
    });
});

// ── PUT /api/products/:id (Admin only) ─────────────────────────────────────

describe('PUT /api/products/:id', () => {
    test('200 admin updates product name and price', async () => {
        const res = await request(app)
            .put(`/api/products/${product2.id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Updated Monitor', price: 850.00 });

        expect(res.status).toBe(200);
        expect(res.body.name).toBe('Updated Monitor');
        expect(res.body.price).toBe(850.00);
        expect(res.body.id).toBe(product2.id);
    });
});

// ── DELETE /api/products/:id (Admin only) ──────────────────────────────────

describe('DELETE /api/products/:id', () => {
    let tempProductId;

    beforeAll(async () => {
        const p = await createProduct({ name: 'To Be Deleted', description: 'Temp', price: 1, stock: 1, category: 'Temp' });
        tempProductId = p.id;
    });

    test('200 admin deletes a product and returns success', async () => {
        const res = await request(app)
            .delete(`/api/products/${tempProductId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ success: true });
    });

    test('404 fetching the deleted product', async () => {
        const res = await request(app).get(`/api/products/${tempProductId}`);

        expect(res.status).toBe(404);
    });
});
