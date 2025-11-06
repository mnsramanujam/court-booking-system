const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'court_booking.db');

console.log('🔄 Resetting database...');

if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('✅ Old database deleted');
} else {
  console.log('ℹ️  No existing database found');
}

console.log('✅ Database reset complete!');
console.log('📝 Next step: Run "npm run dev" to create a fresh database');
