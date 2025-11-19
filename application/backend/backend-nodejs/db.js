// db.js
require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'Team03';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'Team03-dbUser',
  password: process.env.DB_PASSWORD || 'Soft648$eng',
  port: process.env.DB_port || 3306,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

console.log("Database connect")

module.exports = pool;
