const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function main() {
    // Create Admin User
    const password = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@althea.com' },
        update: {},
        create: {
            email: 'admin@althea.com',
            name: 'Admin User',
            password,
            role: 'ADMIN',
        },
    });

    console.log({ admin });

    // Create Products
    const products = [
        { name: 'Fauteuil Médical Ergonomique', price: 1250.00, category: 'Mobilier', description: 'Confort optimal pour les patients.' },
        { name: 'Table d\'Examen Électrique', price: 2400.00, category: 'Mobilier', description: 'Réglable en hauteur.' },
        { name: 'Lampe Scialytique LED', price: 890.00, category: 'Diagnostic', description: 'Éclairage haute précision.' },
        { name: 'Chariot de Soins Inox', price: 450.00, category: 'Mobilier', description: 'Robuste et hygiénique.' },
        { name: 'Échographe Portable', price: 5600.00, category: 'Diagnostic', description: 'Imagerie haute résolution.' },
        { name: 'Autoclave Classe B', price: 3200.00, category: 'Hygiène', description: 'Stérilisation rapide.' },
        { name: 'Tensiomètre Électronique', price: 120.00, category: 'Diagnostic', description: 'Mesure précise.' },
        { name: 'Défibrillateur Automatique', price: 1500.00, category: 'Urgence', description: 'Sauve des vies.' },
    ];

    for (const p of products) {
        await prisma.product.create({
            data: {
                ...p,
                stock: 50,
                image: null // user can upload later
            }
        });
    }

    console.log('Database seeded!');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
