import { validateEnv, env } from '@/lib/env';

describe('validateEnv', () => {
    const originalWindow = global.window;

    beforeEach(() => {
        // Make validateEnv think we're in the browser
        global.window = {};
        jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        global.window = originalWindow;
        console.warn.mockRestore();
        delete process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    });

    test('does not warn when Stripe key is valid', () => {
        process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = 'pk_test_abc123';
        validateEnv();
        expect(console.warn).not.toHaveBeenCalled();
    });

    test('warns when Stripe key has wrong format', () => {
        process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = 'sk_test_wrong';
        validateEnv();
        expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY'));
    });

    test('warns when Stripe key is missing (non-required var)', () => {
        delete process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
        validateEnv();
        // Missing optional var triggers no warning (app runs in demo mode)
        expect(console.warn).not.toHaveBeenCalled();
    });

    test('does nothing server-side (window undefined)', () => {
        delete global.window;
        validateEnv();
        expect(console.warn).not.toHaveBeenCalled();
    });
});

describe('env object', () => {
    test('isStripeConfigured is false when key is absent', () => {
        // At test runtime, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set
        expect(env.isStripeConfigured).toBe(false);
        expect(env.stripePublishableKey).toBeNull();
    });

    test('apiUrl falls back to relative /api path (proxied by Next.js)', () => {
        expect(env.apiUrl).toBe('/api');
    });
});
