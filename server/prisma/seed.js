const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');
const { PRODUCTS } = require('../data/products');

async function main() {
    console.log('Seeding database...');

    // 1. Create Admin User
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@althea.com' },
        update: {},
        create: {
            email: 'admin@althea.com',
            name: 'Admin User',
            password: adminPassword,
            role: 'ADMIN',
        },
    });
    console.log(`  User: ${admin.email} (${admin.role})`);

    // 2. Create Demo Client User
    const clientPassword = await bcrypt.hash('client123', 10);
    const client = await prisma.user.upsert({
        where: { email: 'client@demo.com' },
        update: {},
        create: {
            email: 'client@demo.com',
            name: 'Jean Dupont',
            password: clientPassword,
            role: 'USER',
        },
    });
    console.log(`  User: ${client.email} (${client.role})`);

    // 3. Clear existing products and re-seed all 25
    await prisma.product.deleteMany();
    console.log('  Cleared old products.');

    for (const p of PRODUCTS) {
        await prisma.product.create({
            data: {
                name: p.name,
                description: p.description,
                price: p.price,
                stock: p.stock,
                category: p.category,
                image: p.image || null,
                priority: p.priority || 0,
            },
        });
    }
    console.log(`  Seeded ${PRODUCTS.length} products.`);

    console.log('Database seeded successfully!');
}

main()
    .catch(e => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
