const request = require('supertest');
const app = require('../app');
const { prisma, cleanDatabase, createUser, createProduct } = require('./helpers');

let userToken;
let userId;
let otherToken;
let productId;

beforeAll(async () => {
    await cleanDatabase();

    const { user, token } = await createUser({
        email: 'reviewer@test.com',
        name: 'Reviewer',
        password: 'pass123',
    });
    userToken = token;
    userId = user.id;

    const { token: t2 } = await createUser({
        email: 'other-reviewer@test.com',
        name: 'Other User',
        password: 'pass123',
    });
    otherToken = t2;

    const product = await createProduct({ name: 'Reviewed Product', stock: 10 });
    productId = product.id;
});

afterAll(async () => {
    await prisma.$disconnect();
});

// ── GET /api/reviews/:id ────────────────────────────────────────────────────

describe('GET /api/reviews/:productId', () => {
    test('200 returns an empty array when no reviews yet', async () => {
        const res = await request(app).get(`/api/reviews/${productId}`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});

// ── POST /api/reviews ───────────────────────────────────────────────────────

describe('POST /api/reviews', () => {
    test('401 without authentication', async () => {
        const res = await request(app)
            .post('/api/reviews')
            .send({ productId, rating: 5, comment: 'Great product!' });

        expect(res.status).toBe(401);
    });

    test('201 creates review — userName taken from token, not body', async () => {
        const res = await request(app)
            .post('/api/reviews')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
                productId,
                rating: 4,
                comment: 'Excellent appareil médical.',
                // userName sent from body must be ignored
                userName: 'HACKER_NAME',
            });

        expect(res.status).toBe(201);
        expect(res.body.rating).toBe(4);
        expect(res.body.userId).toBe(userId);
        // Server must use the real name from the DB, ignoring the body
        expect(res.body.userName).toBe('Reviewer');
        expect(res.body.userName).not.toBe('HACKER_NAME');
    });

    test('409 duplicate review on the same product', async () => {
        const res = await request(app)
            .post('/api/reviews')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ productId, rating: 3, comment: 'Deuxième avis tenté.' });

        expect(res.status).toBe(409);
        expect(res.body.error).toMatch(/déjà laissé un avis/i);
    });

    test('400 invalid rating (out of range)', async () => {
        const res = await request(app)
            .post('/api/reviews')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ productId, rating: 10, comment: 'Bad rating value' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/rating/i);
    });

    test('400 comment too short', async () => {
        const res = await request(app)
            .post('/api/reviews')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ productId, rating: 5, comment: 'ok' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/comment/i);
    });

    test('200 GET returns the review just created', async () => {
        const res = await request(app).get(`/api/reviews/${productId}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].comment).toBe('Excellent appareil médical.');
    });
});

// ── PUT /api/reviews/:id ────────────────────────────────────────────────────

describe('PUT /api/reviews/:id', () => {
    let reviewId;

    beforeAll(async () => {
        const res = await request(app).get(`/api/reviews/${productId}`);
        reviewId = res.body[0]?.id;
    });

    test('200 owner can update their review', async () => {
        const res = await request(app)
            .put(`/api/reviews/${reviewId}`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ rating: 3, comment: 'Avis mis à jour après utilisation.' });

        expect(res.status).toBe(200);
        expect(res.body.rating).toBe(3);
        expect(res.body.comment).toBe('Avis mis à jour après utilisation.');
    });

    test('403 another user cannot edit someone else\'s review', async () => {
        const res = await request(app)
            .put(`/api/reviews/${reviewId}`)
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ rating: 1, comment: 'Tentative de modification malveillante.' });

        expect(res.status).toBe(403);
    });

    test('401 without authentication', async () => {
        const res = await request(app)
            .put(`/api/reviews/${reviewId}`)
            .send({ rating: 5, comment: 'Anonymous edit attempt.' });

        expect(res.status).toBe(401);
    });
});

// ── DELETE /api/reviews/:id ─────────────────────────────────────────────────

describe('DELETE /api/reviews/:id', () => {
    let reviewId;

    beforeAll(async () => {
        const res = await request(app).get(`/api/reviews/${productId}`);
        reviewId = res.body[0]?.id;
    });

    test('403 another user cannot delete someone else\'s review', async () => {
        const res = await request(app)
            .delete(`/api/reviews/${reviewId}`)
            .set('Authorization', `Bearer ${otherToken}`);

        expect(res.status).toBe(403);
    });

    test('401 without authentication', async () => {
        const res = await request(app).delete(`/api/reviews/${reviewId}`);
        expect(res.status).toBe(401);
    });

    test('200 owner can delete their own review', async () => {
        const res = await request(app)
            .delete(`/api/reviews/${reviewId}`)
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(res.body.message).toMatch(/supprimé/i);
    });

    test('GET returns empty array after deletion', async () => {
        const res = await request(app).get(`/api/reviews/${productId}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(0);
    });
});
