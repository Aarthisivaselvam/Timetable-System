// backend/db.js
// MySQL connection pool using mysql2

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'timetable_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Quick connectivity test on startup (non-fatal if it fails)
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ MySQL connected successfully');
    conn.release();
  } catch (err) {
    console.error('⚠️  MySQL connection failed:', err.message);
    console.error('   The frontend will still work using its localStorage fallback.');
  }
})();

module.exports = pool;
