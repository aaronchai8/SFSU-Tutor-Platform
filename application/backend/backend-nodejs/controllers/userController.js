const { pool } = require('../config/database');

async function listUsers(req, res) {
  const [rows] = await pool.execute('SELECT id, name, email, created_at FROM users ORDER BY created_at DESC');
  res.json({ users: rows });
}

async function me(req, res) {
  const [rows] = await pool.execute('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.userId]);
  if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
  res.json({ user: rows[0] });
}

module.exports = { listUsers, me };
