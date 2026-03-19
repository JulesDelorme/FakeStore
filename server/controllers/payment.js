// Simulates Stripe Payment Intent Creation
exports.createPaymentIntent = async (req, res) => {
    const { amount } = req.body;

    // In a real app, we would talk to Stripe here
    // const paymentIntent = await stripe.paymentIntents.create({ amount, currency: 'eur' });

    // For demo, we return a fake client secret
    setTimeout(() => {
        res.json({ clientSecret: 'pi_fake_secret_123456789' });
    }, 1000); // Simulate network delay
};
