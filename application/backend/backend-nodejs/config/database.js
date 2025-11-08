const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'Team03-dbUser',
  password: process.env.DB_PASSWORD || 'Soft648$eng',
  database: process.env.DB_NAME || 'Team03',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = { pool };
