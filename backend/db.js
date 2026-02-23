const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'nutribot',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test connection on startup
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected (phpMyAdmin ready)');
    conn.release();
  })
  .catch(err => {
    console.error('❌ MySQL connection error:', err.message);
    console.error('   → Make sure phpMyAdmin / MySQL is running and .env is correct');
  });

module.exports = pool;
