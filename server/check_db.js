const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const products = await prisma.product.findMany();
    console.log('Product count:', products.length);
    
    if (products.length > 0) {
        products.forEach(p => {
            console.log(`  #${p.id} - ${p.name} | ${p.price} EUR | stock: ${p.stock} | cat: ${p.category}`);
        });
    } else {
        console.log('  >>> No products in the database!');
    }

    const users = await prisma.user.findMany({ select: { id: true, email: true, name: true, role: true } });
    console.log('\nUser count:', users.length);
    users.forEach(u => console.log(`  #${u.id} - ${u.email} (${u.role})`));

    const orders = await prisma.order.findMany({ include: { items: true } });
    console.log('\nOrder count:', orders.length);
    orders.forEach(o => console.log(`  #${o.id} - total: ${o.total} EUR | status: ${o.status} | items: ${o.items.length}`));
}

main()
    .catch(e => console.error('Error:', e.message))
    .finally(() => prisma.$disconnect());
