const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-for-tests-only';

/**
 * Generate a JWT token for a given userId and role.
 */
function generateToken(userId, role = 'USER') {
    return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: '1d' });
}

/**
 * Create a user in the DB, return { user, token }.
 */
async function createUser({ email, name = 'Test User', password = 'password123', role = 'USER' } = {}) {
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: { email, name, password: hashed, role },
    });
    const token = generateToken(user.id, user.role);
    return { user, token };
}

/**
 * Shortcut to create an admin user.
 */
async function createAdmin({ email = 'admin@test.com', name = 'Admin User', password = 'admin123' } = {}) {
    return createUser({ email, name, password, role: 'ADMIN' });
}

/**
 * Create a product in the DB, return the product.
 */
async function createProduct(overrides = {}) {
    return prisma.product.create({
        data: {
            name: 'Test Product',
            description: 'A test product description',
            price: 29.99,
            stock: 100,
            category: 'Electronics',
            priority: 1,
            ...overrides,
        },
    });
}

/**
 * Delete all rows from all tables in correct order (foreign keys).
 */
async function cleanDatabase() {
    await prisma.review.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.address.deleteMany();
    await prisma.contactMessage.deleteMany();
    await prisma.product.deleteMany();
    await prisma.passwordResetToken.deleteMany();
    await prisma.emailVerificationToken.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany();
}

module.exports = { prisma, generateToken, createUser, createAdmin, createProduct, cleanDatabase };
