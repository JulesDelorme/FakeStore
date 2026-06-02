const dotenv = require('dotenv');
dotenv.config();

const prisma = require('../prisma/client');
const { roundCurrency } = require('../utils/orderUtils');

const stripeKey = process.env.STRIPE_SECRET_KEY;

if (process.env.NODE_ENV !== 'test' && (!stripeKey || stripeKey.includes('REPLACE'))) {
    console.warn('⚠️  STRIPE_SECRET_KEY is not configured! Payment will fail.');
    console.warn('   Get your test key at: https://dashboard.stripe.com/test/apikeys');
}

const stripe = stripeKey && !stripeKey.includes('REPLACE')
    ? require('stripe')(stripeKey)
    : null;

exports.createPaymentIntent = async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Items are required.' });
        }

        const lineItems = items.map(i => ({ id: parseInt(i.id), qty: parseInt(i.quantity) }));
        if (lineItems.some(i => isNaN(i.id) || i.id <= 0)) {
            return res.status(400).json({ error: 'All items must have a valid product ID.' });
        }
        if (lineItems.some(i => !Number.isInteger(i.qty) || i.qty <= 0)) {
            return res.status(400).json({ error: 'All items must have a valid quantity.' });
        }

        // Merge duplicate product IDs (same product ordered twice in cart)
        const merged = new Map();
        for (const { id, qty } of lineItems) {
            merged.set(id, (merged.get(id) || 0) + qty);
        }
        const uniqueIds = [...merged.keys()];

        // Fetch DB prices — never trust the client-supplied amount
        const products = await prisma.product.findMany({
            where: { id: { in: uniqueIds } },
            select: { id: true, price: true },
        });

        if (products.length !== uniqueIds.length) {
            return res.status(400).json({ error: 'One or more products not found.' });
        }

        const priceMap = Object.fromEntries(products.map(p => [p.id, p.price]));
        const amount = roundCurrency([...merged.entries()].reduce((sum, [id, qty]) => sum + priceMap[id] * qty, 0));

        if (amount <= 0) {
            return res.status(400).json({ error: 'Order total must be greater than 0.' });
        }

        // Mode démo : Stripe non configuré
        if (!stripe) {
            return res.json({
                clientSecret: 'mock_' + Date.now(),
                mock: true,
            });
        }

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency: 'eur',
            automatic_payment_methods: { enabled: true },
        });

        res.json({ clientSecret: paymentIntent.client_secret });
    } catch (err) {
        console.error('Stripe error:', err.message);
        res.status(500).json({ error: 'Payment intent creation failed', details: err.message });
    }
};
