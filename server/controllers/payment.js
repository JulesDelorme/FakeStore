const dotenv = require('dotenv');
dotenv.config();

const prisma = require('../prisma/client');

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

        const lineItems = items.map(i => ({ id: parseInt(i.id), qty: parseInt(i.quantity) || 1 }));
        if (lineItems.some(i => isNaN(i.id) || i.id <= 0)) {
            return res.status(400).json({ error: 'All items must have a valid product ID.' });
        }

        // Fetch DB prices — never trust the client-supplied amount
        const products = await prisma.product.findMany({
            where: { id: { in: lineItems.map(i => i.id) } },
            select: { id: true, price: true },
        });

        if (products.length !== lineItems.length) {
            return res.status(400).json({ error: 'One or more products not found.' });
        }

        const priceMap = Object.fromEntries(products.map(p => [p.id, p.price]));
        const amount = lineItems.reduce((sum, { id, qty }) => sum + priceMap[id] * qty, 0);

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
