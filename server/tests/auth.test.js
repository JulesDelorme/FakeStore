const request = require('supertest');
const app = require('../app');
const { prisma, cleanDatabase, createUser, generateToken } = require('./helpers');

beforeAll(async () => {
    await cleanDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

// ── POST /api/auth/register ─────────────────────────────────────────────────

describe('POST /api/auth/register', () => {
    test('200 registers a new user and returns user object (token set as httpOnly cookie)', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ email: 'newuser@test.com', name: 'New User', password: 'password123' });

        expect(res.status).toBe(200);
        expect(res.body).not.toHaveProperty('token'); // token is in httpOnly cookie, not body
        expect(res.headers['set-cookie']).toBeDefined();
        expect(res.body.user).toMatchObject({
            email: 'newuser@test.com',
            name: 'New User',
            role: 'USER',
        });
        expect(res.body.user).toHaveProperty('id');
        expect(res.body.user).not.toHaveProperty('password');
    });

    test('400 if email already exists', async () => {
        // Register once
        await request(app)
            .post('/api/auth/register')
            .send({ email: 'duplicate@test.com', name: 'User One', password: 'pass123' });

        // Try again with same email
        const res = await request(app)
            .post('/api/auth/register')
            .send({ email: 'duplicate@test.com', name: 'User Two', password: 'pass456' });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
        expect(res.body.error).toMatch(/already exists/i);
    });

    test('400 if email is invalid', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ email: 'not-an-email', name: 'Valid Name', password: 'password123' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/invalid email/i);
    });

    test('400 if name is too short (< 2 chars)', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ email: 'shortname@test.com', name: 'A', password: 'password123' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/name/i);
    });

    test('400 if password is too short (< 6 chars)', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ email: 'shortpw@test.com', name: 'Valid Name', password: '123' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/password/i);
    });
});

// ── POST /api/auth/login ────────────────────────────────────────────────────

describe('POST /api/auth/login', () => {
    beforeAll(async () => {
        await createUser({ email: 'login@test.com', name: 'Login User', password: 'mypassword' });
    });

    test('200 valid credentials return user (token set as httpOnly cookie)', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'login@test.com', password: 'mypassword' });

        expect(res.status).toBe(200);
        expect(res.body).not.toHaveProperty('token'); // token is in httpOnly cookie, not body
        expect(res.headers['set-cookie']).toBeDefined();
        expect(res.body.user).toMatchObject({
            email: 'login@test.com',
            name: 'Login User',
            role: 'USER',
        });
    });

    test('401 wrong password returns invalid credentials', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'login@test.com', password: 'wrongpassword' });

        expect(res.status).toBe(401);
        expect(res.body.error).toMatch(/invalid credentials/i);
    });

    test('401 user not found returns invalid credentials', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'nobody@test.com', password: 'anypassword' });

        expect(res.status).toBe(401);
        expect(res.body.error).toMatch(/invalid credentials/i);
    });
});

// ── GET /api/auth/addresses ─────────────────────────────────────────────────

describe('GET /api/auth/addresses', () => {
    let token;

    beforeAll(async () => {
        const { token: t } = await createUser({ email: 'addr-get@test.com', name: 'Addr User', password: 'pass123' });
        token = t;
    });

    test('200 returns empty array for new user', async () => {
        const res = await request(app)
            .get('/api/auth/addresses')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body).toHaveLength(0);
    });

    test('401 without token', async () => {
        const res = await request(app).get('/api/auth/addresses');

        expect(res.status).toBe(401);
        expect(res.body).toHaveProperty('error');
    });
});

// ── POST /api/auth/addresses ────────────────────────────────────────────────

describe('POST /api/auth/addresses', () => {
    let token;

    beforeAll(async () => {
        const { token: t } = await createUser({ email: 'addr-post@test.com', name: 'Addr Post User', password: 'pass123' });
        token = t;
    });

    test('201 creates address with all required fields', async () => {
        const res = await request(app)
            .post('/api/auth/addresses')
            .set('Authorization', `Bearer ${token}`)
            .send({
                firstName: 'Jean',
                lastName: 'Dupont',
                street: '12 Rue de la Paix',
                city: 'Paris',
                zip: '75001',
                country: 'France',
            });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.street).toBe('12 Rue de la Paix');
        expect(res.body.city).toBe('Paris');
        expect(res.body.zip).toBe('75001');
    });

    test('400 missing required field: street', async () => {
        const res = await request(app)
            .post('/api/auth/addresses')
            .set('Authorization', `Bearer ${token}`)
            .send({ city: 'Paris', zip: '75001' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/street/i);
    });

    test('400 missing required field: city', async () => {
        const res = await request(app)
            .post('/api/auth/addresses')
            .set('Authorization', `Bearer ${token}`)
            .send({ street: '1 Rue Test', zip: '75001' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/city/i);
    });

    test('400 missing required field: zip', async () => {
        const res = await request(app)
            .post('/api/auth/addresses')
            .set('Authorization', `Bearer ${token}`)
            .send({ street: '1 Rue Test', city: 'Paris' });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/zip/i);
    });
});

// ── DELETE /api/auth/addresses/:id ─────────────────────────────────────────

describe('DELETE /api/auth/addresses/:id', () => {
    let token, otherToken, addressId;

    beforeAll(async () => {
        const { user, token: t } = await createUser({ email: 'addr-del@test.com', name: 'Del User', password: 'pass123' });
        token = t;

        const { token: t2 } = await createUser({ email: 'addr-other@test.com', name: 'Other User', password: 'pass123' });
        otherToken = t2;

        // Create an address for the first user
        const res = await request(app)
            .post('/api/auth/addresses')
            .set('Authorization', `Bearer ${token}`)
            .send({ street: '5 Rue Delete', city: 'Lyon', zip: '69000' });

        addressId = res.body.id;
    });

    test('200 deletes own address and returns success', async () => {
        const res = await request(app)
            .delete(`/api/auth/addresses/${addressId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ success: true });
    });

    test('404 if address belongs to a different user', async () => {
        // Create a fresh address owned by the first user
        const addrRes = await request(app)
            .post('/api/auth/addresses')
            .set('Authorization', `Bearer ${token}`)
            .send({ street: '6 Rue Others', city: 'Marseille', zip: '13000' });

        const ownedId = addrRes.body.id;

        // Attempt to delete it as the other user
        const res = await request(app)
            .delete(`/api/auth/addresses/${ownedId}`)
            .set('Authorization', `Bearer ${otherToken}`);

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('error');
    });
});

// ── POST /api/auth/refresh ──────────────────────────────────────────────────

describe('POST /api/auth/refresh', () => {
    test('200 issues new access + refresh cookies when refresh token is valid', async () => {
        // Log in to obtain a refresh token cookie
        const loginRes = await request(app)
            .post('/api/auth/login')
            .send({ email: 'login@test.com', password: 'mypassword' });

        const cookies = loginRes.headers['set-cookie'];
        expect(Array.isArray(cookies)).toBe(true);

        // Extract the refreshToken cookie (path=/api/auth/refresh)
        const refreshCookie = cookies.find(c => c.startsWith('refreshToken='));
        expect(refreshCookie).toBeDefined();

        const res = await request(app)
            .post('/api/auth/refresh')
            .set('Cookie', refreshCookie);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        // A new access token cookie must be set
        expect(res.headers['set-cookie']).toBeDefined();
        const newCookies = [].concat(res.headers['set-cookie']);
        expect(newCookies.some(c => c.startsWith('token='))).toBe(true);
    });

    test('401 without refresh token cookie', async () => {
        const res = await request(app).post('/api/auth/refresh');
        expect(res.status).toBe(401);
    });

    test('401 with a tampered refresh token', async () => {
        const res = await request(app)
            .post('/api/auth/refresh')
            .set('Cookie', 'refreshToken=this.is.invalid');
        expect(res.status).toBe(401);
    });
});

// ── PUT /api/auth/profile ───────────────────────────────────────────────────

describe('PUT /api/auth/profile', () => {
    let token;

    beforeAll(async () => {
        const { token: t } = await createUser({ email: 'profile@test.com', name: 'Profile User', password: 'currentpwd' });
        token = t;
    });

    test('200 updates name successfully', async () => {
        const res = await request(app)
            .put('/api/auth/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Updated Name' });

        expect(res.status).toBe(200);
        expect(res.body.name).toBe('Updated Name');
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('email');
    });

    test('401 wrong current password when changing password', async () => {
        const res = await request(app)
            .put('/api/auth/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({ password: 'newpassword', currentPassword: 'wrongcurrentpwd' });

        expect(res.status).toBe(401);
        expect(res.body.error).toMatch(/incorrect current password/i);
    });

    test('401 without token', async () => {
        const res = await request(app)
            .put('/api/auth/profile')
            .send({ name: 'Hacker' });

        expect(res.status).toBe(401);
    });
});
