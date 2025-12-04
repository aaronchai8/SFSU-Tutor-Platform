// routes/authRoutes.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();

const db = require('../db'); // your MySQL pool/connection
const { verifyToken } = require('../middleware/authMiddleware');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '1h';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined. Set it in your .env file.');
}

// =====================
// POST /api/auth/register
// =====================
router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword, avatar } = req.body;

    // 1) Basic validation
    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    // Optional: enforce SFSU email
    if (!email.toLowerCase().endsWith('@sfsu.edu')) {
      return res.status(400).json({ error: 'Please use your SFSU email address.' });
    }

    // 2) Check if email already exists
    const [existingUsers] = await db.query(
      'SELECT user_id FROM users WHERE email = ?',
      [email.toLowerCase()]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }

    // 3) Hash the password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 4) Profile picture
    const profilePic = avatar || 'default.png';

    // 5) Insert new user
    const [result] = await db.query(
      `INSERT INTO users (name, email, password_hash, role, profile_pic)
       VALUES (?, ?, ?, 'Student', ?)`,
      [name, email.toLowerCase(), passwordHash, profilePic]
    );

    // 6) Generate JWT token (immediately logs in the user)
    const token = jwt.sign(
      {
        user_id: result.insertId,
        role: 'Student',
        name,
        email: email.toLowerCase()
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // 7) Send response with token + user
    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        user_id: result.insertId,
        name,
        email: email.toLowerCase(),
        role: 'Student',
        profile_pic: profilePic
      }
    });

  } catch (err) {
    console.error('Error in /auth/register:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});


// =====================
// POST /api/auth/login
// =====================
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1) Basic validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // 2) Find user by email
    const [rows] = await db.query(
      'SELECT user_id, name, email, password_hash, role, profile_pic FROM users WHERE email = ?',
      [email.toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = rows[0];

    // 3) Compare password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // 4) Create JWT
    const token = jwt.sign(
      {
        user_id: user.user_id,
        role: user.role,
        name: user.name,
        email: user.email
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // 5) Return token + user info
    return res.json({
      message: 'Login successful.',
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile_pic: user.profile_pic
      }
    });
  } catch (err) {
    console.error('Error in /auth/login:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// =====================
// GET /api/auth/me  (test token)
// =====================
router.get('/auth/me', verifyToken, (req, res) => {
  // req.user is set by verifyToken middleware
  const { user_id, name, email, role } = req.user;
  return res.json({
    user: { user_id, name, email, role }
  });
});

module.exports = router;
