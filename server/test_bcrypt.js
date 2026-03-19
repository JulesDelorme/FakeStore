const bcrypt = require('bcryptjs');

async function test() {
    const hash = '$2b$10$5mEBKrDIIPzKLLHvWjXFg.XzwZI3QcV5TA3LyOOxaRvPocYDqI1E2';
    const password = 'admin123';
    const result = await bcrypt.compare(password, hash);
    console.log('Result:', result);
    
    // Also try without salt rounds specification if that matters (it shouldn't)
    const newHash = await bcrypt.hash(password, 10);
    console.log('New Hash Match:', await bcrypt.compare(password, newHash));
}

test();
