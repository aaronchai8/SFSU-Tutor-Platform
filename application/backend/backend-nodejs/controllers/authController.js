const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { pool } = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

  const { name, email, password } = req.body;

  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) return res.status(400).json({ error: 'Email already registered' });

  const hashedPassword = await bcrypt.hash(password, 12);
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password, created_at) VALUES (?, ?, ?, NOW())',
    [name, email, hashedPassword]
  );

  const token = jwt.sign({ userId: result.insertId, email, name }, JWT_SECRET, { expiresIn: '24h' });

  res.status(201).json({ message: 'Registration successful', user: { id: result.insertId, name, email }, token });
}

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Validation failed', details: errors.array() });

  const { email, password } = req.body;
  const [users] = await pool.execute('SELECT id, name, email, password FROM users WHERE email = ?', [email]);
  if (users.length === 0) return res.status(401).json({ error: 'Invalid email or password' });

  const user = users[0];
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

  const token = jwt.sign({ userId: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email }, token });
}

module.exports = { register, login };
