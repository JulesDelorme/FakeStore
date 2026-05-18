const { execSync } = require('child_process');
const path = require('path');

module.exports = async () => {
    process.env.DATABASE_URL = 'file:./prisma/test.db';
    execSync('npx prisma db push --force-reset --accept-data-loss', {
        cwd: path.join(__dirname, '..'),
        env: { ...process.env, DATABASE_URL: 'file:./prisma/test.db' },
        stdio: 'pipe',
    });
};
