// backend/seed.js
// Creates demo users with properly generated bcrypt hashes.
// Run with: npm run seed  (after `npm install` and after importing timetable.sql)

const bcrypt = require('bcryptjs');
const pool = require('./db');

const demoUsers = [
  { name: 'Administrator', username: 'admin', password: 'admin123', userType: 'admin' },
  { name: 'Demo Teacher', username: 'teacher', password: 'teacher123', userType: 'teacher' },
  { name: 'Demo Student', username: 'student', password: 'student123', userType: 'student' }
];

(async () => {
  try {
    for (const u of demoUsers) {
      const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [u.username]);
      if (existing.length) {
        console.log(`↷ Skipping "${u.username}" (already exists)`);
        continue;
      }
      const hashed = await bcrypt.hash(u.password, 10);
      await pool.query(
        'INSERT INTO users (name, username, password, user_type) VALUES (?, ?, ?, ?)',
        [u.name, u.username, hashed, u.userType]
      );
      console.log(`✅ Created user "${u.username}" / "${u.password}" (${u.userType})`);
    }
    console.log('\nDone! You can now log in with:');
    console.log('  admin    / admin123');
    console.log('  teacher  / teacher123');
    console.log('  student  / student123');
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    process.exit(0);
  }
})();
