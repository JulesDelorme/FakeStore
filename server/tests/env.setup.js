process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'file:./prisma/test.db';
process.env.JWT_SECRET = 'test-jwt-secret-for-tests-only';
process.env.PORT = '3099';
process.env.CORS_ORIGIN = 'http://localhost:3000';
// No STRIPE_SECRET_KEY → payment goes into demo/mock mode
// No RESEND_API_KEY → email errors are logged silently (non-blocking)
