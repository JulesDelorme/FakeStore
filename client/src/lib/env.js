/**
 * Client-side environment variable validation.
 * Call this once at app startup (root layout). Throws in production if a
 * required variable is missing; logs a warning in development.
 */

const VARS = [
    {
        key: 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
        required: false, // optional — app runs in demo mode without it
        validate: (v) => v.startsWith('pk_'),
        hint: 'Doit commencer par "pk_test_" ou "pk_live_". Obtenir sur https://dashboard.stripe.com/test/apikeys',
    },
];

export function validateEnv() {
    if (typeof window === 'undefined') return; // server-side — skip

    const missing = [];
    const invalid = [];

    for (const { key, required, validate, hint } of VARS) {
        const value = process.env[key];

        if (!value) {
            if (required) missing.push({ key, hint });
        } else if (validate && !validate(value)) {
            invalid.push({ key, hint });
        }
    }

    if (missing.length === 0 && invalid.length === 0) return;

    const lines = [
        '╔═══════════════════════════════════════════════╗',
        '║   ⚠️  Variables d\'environnement manquantes     ║',
        '╚═══════════════════════════════════════════════╝',
        '',
    ];

    for (const { key, hint } of missing) {
        lines.push(`  ✗ MANQUANTE : ${key}`);
        if (hint) lines.push(`    → ${hint}`);
    }
    for (const { key, hint } of invalid) {
        lines.push(`  ✗ INVALIDE  : ${key}`);
        if (hint) lines.push(`    → ${hint}`);
    }

    lines.push('');
    lines.push('  Copiez .env.example → .env.local et remplissez les valeurs.');

    const msg = lines.join('\n');

    if (process.env.NODE_ENV === 'production' && missing.some(m => VARS.find(v => v.key === m.key)?.required)) {
        throw new Error(msg);
    } else {
        console.warn(msg);
    }
}

/**
 * Typed, validated env vars for use throughout the app.
 * Import this instead of process.env directly.
 */
export const env = {
    stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || null,
    // Relative path — routes through Next.js proxy (no CORS/cookie issues)
    apiUrl: process.env.NEXT_PUBLIC_API_URL || '/api',
    isStripeConfigured: !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
};
