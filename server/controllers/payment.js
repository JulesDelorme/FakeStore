const dotenv = require('dotenv');
dotenv.config();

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
        const { amount } = req.body;
        if (!amount || typeof amount !== 'number' || amount <= 0) {
            return res.status(400).json({ error: 'Invalid amount. Must be a positive number.' });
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
