const prisma = require('../prisma/client');
const PDFDocument = require('pdfkit');
const { sendOrderConfirmation } = require('../services/email');
const { roundCurrency } = require('../utils/orderUtils');
const { validateShippingAddress } = require('../middleware/validate');

exports.createOrder = async (req, res) => {
    try {
        const { items, shippingAddress, stripePaymentId } = req.body;
        // Always derive the owner from the authenticated token, never trust the request body
        const userId = req.user?.userId ?? null;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Order must contain at least one item' });
        }

        const addrError = validateShippingAddress(shippingAddress);
        if (addrError) return res.status(400).json({ error: addrError });

        // ── Stock check + order creation in a single transaction ──────────────
        const order = await prisma.$transaction(async (tx) => {
            // 1. Parse and validate all line items upfront
            const lineItems = [];
            for (const item of items) {
                const productId = parseInt(item.id);
                if (isNaN(productId) || productId <= 0) {
                    throw Object.assign(new Error('Chaque article doit avoir un identifiant produit valide.'), { status: 400 });
                }
                const qty = parseInt(item.quantity);
                if (!Number.isInteger(qty) || qty <= 0) {
                    throw Object.assign(new Error('La quantité doit être un entier positif.'), { status: 400 });
                }
                lineItems.push({ productId, qty });
            }

            // 2. Fetch all products in one query
            const uniqueIds = [...new Set(lineItems.map(l => l.productId))];
            const products = await tx.product.findMany({ where: { id: { in: uniqueIds } } });
            const productMap = new Map(products.map(p => [p.id, p]));

            // 3. Aggregate quantities per product, then check stock
            const qtyByProduct = new Map();
            for (const { productId, qty } of lineItems) {
                qtyByProduct.set(productId, (qtyByProduct.get(productId) || 0) + qty);
            }
            for (const [productId, totalQty] of qtyByProduct) {
                const product = productMap.get(productId);
                if (!product) {
                    throw Object.assign(new Error(`Produit introuvable (id: ${productId})`), { status: 404 });
                }
                if (product.stock < totalQty) {
                    throw Object.assign(
                        new Error(`Stock insuffisant pour "${product.name}" (disponible: ${product.stock}, demandé: ${totalQty})`),
                        { status: 409 }
                    );
                }
            }

            // 4. Compute total from DB prices — never trust the client-supplied value
            const computedTotal = roundCurrency(
                lineItems.reduce((sum, { productId, qty }) => sum + productMap.get(productId).price * qty, 0)
            );

            // 5. Create the order
            const newOrder = await tx.order.create({
                data: {
                    userId: userId ? parseInt(userId) : null,
                    total: computedTotal,
                    status: 'Processing',
                    shippingAddress: shippingAddress ? JSON.stringify(shippingAddress) : null,
                    stripePaymentId: stripePaymentId || null,
                    items: {
                        create: lineItems.map(({ productId, qty }) => ({
                            productId,
                            name: productMap.get(productId).name,
                            quantity: qty,
                            price: productMap.get(productId).price,
                        })),
                    },
                },
                include: { items: true },
            });

            // 6. Decrement stock (parallel updates)
            await Promise.all([...qtyByProduct.entries()].map(([productId, totalQty]) =>
                tx.product.update({
                    where: { id: productId },
                    data: { stock: { decrement: totalQty } },
                })
            ));

            return newOrder;
        });

        res.status(201).json(order);

        sendOrderConfirmation(order, shippingAddress || {}).catch(err =>
            console.error('Order confirmation email failed:', err.message)
        );
    } catch (err) {
        const status = err.status || 500;
        console.error('Create order error:', err.message);
        res.status(status).json({ error: err.message || 'Failed to create order' });
    }
};

exports.getUserOrders = async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        if (isNaN(userId)) return res.status(400).json({ error: 'Invalid user ID' });

        // Only the account owner or an admin may read this user's orders
        if (req.user.userId !== userId && req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied.' });
        }

        const orders = await prisma.order.findMany({
            where: { userId },
            include: { items: true },
            orderBy: { createdAt: 'desc' },
        });

        const parsed = orders.map(o => ({
            ...o,
            shippingAddress: o.shippingAddress ? JSON.parse(o.shippingAddress) : null,
        }));

        res.json(parsed);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid order ID' });

        const order = await prisma.order.findUnique({
            where: { id },
            include: { items: true },
        });

        if (!order) return res.status(404).json({ error: 'Order not found' });

        if (order.userId !== req.user.userId && req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied.' });
        }

        res.json({
            ...order,
            shippingAddress: order.shippingAddress ? JSON.parse(order.shippingAddress) : null,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch order' });
    }
};

exports.downloadInvoice = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid order ID' });

        const order = await prisma.order.findUnique({
            where: { id },
            include: { items: true },
        });
        if (!order) return res.status(404).json({ error: 'Order not found' });

        if (order.userId !== req.user.userId && req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied.' });
        }

        const addr = order.shippingAddress ? JSON.parse(order.shippingAddress) : {};
        const tax = order.total * 0.2;
        const ht = order.total - tax;

        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="facture-${id}.pdf"`);
        doc.pipe(res);

        // Header
        doc.fontSize(22).font('Helvetica-Bold').text('ALTHEA SYSTEMS', 50, 50);
        doc.fontSize(10).font('Helvetica').fillColor('#666')
            .text('12 Avenue de la Médecine, 75015 Paris', 50, 80)
            .text('contact@althea-systems.com', 50, 95);

        doc.fontSize(22).font('Helvetica-Bold').fillColor('#000')
            .text('FACTURE', 400, 50, { align: 'right' });
        doc.fontSize(10).font('Helvetica').fillColor('#444')
            .text(`N° ${String(id).padStart(6, '0')}`, 400, 80, { align: 'right' })
            .text(`Date : ${new Date(order.createdAt).toLocaleDateString('fr-FR')}`, 400, 95, { align: 'right' });

        // Divider
        doc.moveTo(50, 120).lineTo(545, 120).strokeColor('#ddd').stroke();

        // Billing address
        doc.fontSize(10).font('Helvetica-Bold').fillColor('#000').text('Facturé à :', 50, 135);
        doc.font('Helvetica').fillColor('#444')
            .text(`${addr.firstName || ''} ${addr.lastName || ''}`, 50, 150)
            .text(addr.address || '', 50, 165)
            .text(`${addr.zipCode || ''} ${addr.city || ''}`, 50, 180)
            .text(addr.email || '', 50, 195);

        // Table header
        const tableTop = 230;
        doc.rect(50, tableTop, 495, 22).fill('#f0f0f0');
        doc.fontSize(9).font('Helvetica-Bold').fillColor('#000')
            .text('Désignation', 55, tableTop + 7)
            .text('Qté', 350, tableTop + 7, { width: 50, align: 'right' })
            .text('Prix unitaire', 400, tableTop + 7, { width: 80, align: 'right' })
            .text('Total HT', 480, tableTop + 7, { width: 65, align: 'right' });

        // Table rows
        let y = tableTop + 30;
        doc.font('Helvetica').fillColor('#222').fontSize(9);
        order.items.forEach((item, i) => {
            if (i % 2 === 0) doc.rect(50, y - 4, 495, 20).fill('#fafafa');
            doc.fillColor('#222')
                .text(item.name, 55, y)
                .text(String(item.quantity), 350, y, { width: 50, align: 'right' })
                .text(`${item.price.toFixed(2)} €`, 400, y, { width: 80, align: 'right' })
                .text(`${(item.price * item.quantity).toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
            y += 22;
        });

        // Totals
        y += 10;
        doc.moveTo(50, y).lineTo(545, y).strokeColor('#ddd').stroke();
        y += 15;
        doc.fontSize(10).font('Helvetica').fillColor('#444')
            .text('Sous-total HT', 380, y)
            .text(`${ht.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
        y += 18;
        doc.text('TVA (20%)', 380, y)
            .text(`${tax.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
        y += 18;
        doc.font('Helvetica-Bold').fillColor('#000').fontSize(12)
            .text('Total TTC', 380, y)
            .text(`${order.total.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });

        // Footer
        doc.fontSize(8).font('Helvetica').fillColor('#aaa')
            .text('Althea Systems SAS — SIRET 000 000 000 00000 — TVA FR00000000000', 50, 760, { align: 'center', width: 495 });

        doc.end();
    } catch (err) {
        console.error('Invoice error:', err.message);
        res.status(500).json({ error: 'Failed to generate invoice' });
    }
};

exports.cancelOrder = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid order ID' });

        const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
        if (!order) return res.status(404).json({ error: 'Order not found' });

        // Only the owner (or an admin) can cancel
        const isAdmin = req.user.role === 'ADMIN';
        if (!isAdmin && order.userId !== req.user.userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        if (order.status !== 'Processing') {
            return res.status(409).json({ error: `Impossible d'annuler une commande avec le statut "${order.status}".` });
        }

        // Cancel + restore stock atomically
        await prisma.$transaction(async (tx) => {
            await tx.order.update({ where: { id }, data: { status: 'Cancelled' } });

            for (const item of order.items) {
                if (!item.productId) continue;
                await tx.product.update({
                    where: { id: item.productId },
                    data: { stock: { increment: item.quantity } },
                });
            }
        });

        res.json({ message: 'Commande annulée avec succès.' });
    } catch (err) {
        console.error('Cancel order error:', err.message);
        res.status(500).json({ error: 'Failed to cancel order' });
    }
};
