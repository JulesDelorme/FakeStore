module.exports = {
    testEnvironment: 'node',
    globalSetup: './tests/global.setup.js',
    globalTeardown: './tests/global.teardown.js',
    setupFiles: ['./tests/env.setup.js'],
    setupFilesAfterEnv: ['./tests/mocks.setup.js'],
    testMatch: ['**/tests/**/*.test.js'],
    verbose: true,
    testTimeout: 15000,
};
