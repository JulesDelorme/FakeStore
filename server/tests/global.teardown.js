const fs = require('fs');
const path = require('path');

module.exports = async () => {
    const dbPath = path.join(__dirname, '../prisma/test.db');
    if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
    // Also remove WAL/SHM files if they exist
    [dbPath + '-wal', dbPath + '-shm'].forEach(f => {
        if (fs.existsSync(f)) fs.unlinkSync(f);
    });
};
