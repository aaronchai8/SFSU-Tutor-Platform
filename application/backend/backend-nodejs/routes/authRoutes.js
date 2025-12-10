// routes/authRoutes.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();

const db = require('../db'); 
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
// GET /api/auth/me  (get current user profile)
// =====================
router.get('/auth/me', verifyToken, async (req, res) => {
  try {
    // req.user is set by verifyToken middleware
    const userId = req.user.user_id;
    
    // Fetch full user data from database to get latest info including profile_pic
    const [rows] = await db.query(
      'SELECT user_id, name, email, role, profile_pic FROM users WHERE user_id = ?',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = rows[0];
    return res.json({
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile_pic: user.profile_pic || 'default.png'
      }
    });
  } catch (err) {
    console.error('Error in /auth/me:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// =====================
// GET /api/navbar/user-info - Get user info for navbar (with counts)
// =====================
router.get('/navbar/user-info', verifyToken, async (req, res) => {
  try {
    const userId = req.user.user_id;
    const userRole = req.user.role;

    // Get user basic info
    const [userRows] = await db.query(
      'SELECT user_id, name, email, role, profile_pic FROM users WHERE user_id = ?',
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userRows[0];
    const result = {
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile_pic: user.profile_pic || 'default.png'
      },
      counts: {}
    };

    // Get unread message count
    const [unreadRows] = await db.query(
      `SELECT COUNT(*) AS count
       FROM messages m
       JOIN post_requests pr ON m.request_id = pr.request_id
       WHERE m.recipient_id = ? AND m.is_read = 0
       AND pr.status = 'Accepted'`,
      [userId]
    );
    result.counts.unreadMessages = unreadRows[0]?.count || 0;

    // Get pending requests count (for students)
    if (userRole === 'Student') {
      const [pendingRows] = await db.query(
        `SELECT COUNT(*) AS count
         FROM post_requests
         WHERE student_id = ? AND status = 'Pending'`,
        [userId]
      );
      result.counts.pendingRequests = pendingRows[0]?.count || 0;
    }

    // Get pending posts count (for tutors)
    if (userRole === 'Tutor') {
      const [pendingPostRows] = await db.query(
        `SELECT COUNT(*) AS count
         FROM tutor_posts
         WHERE tutor_id = ? AND approval_status = 'Pending'`,
        [userId]
      );
      result.counts.pendingPosts = pendingPostRows[0]?.count || 0;
    }

    // Get pending approvals count (for admins)
    if (userRole === 'Admin') {
      const [roleRequestRows] = await db.query(
        `SELECT COUNT(*) AS count
         FROM role_requests
         WHERE status = 'Pending'`,
        []
      );
      const [tutorPostRows] = await db.query(
        `SELECT COUNT(*) AS count
         FROM tutor_posts
         WHERE approval_status = 'Pending'`,
        []
      );
      result.counts.pendingRoleRequests = roleRequestRows[0]?.count || 0;
      result.counts.pendingTutorPosts = tutorPostRows[0]?.count || 0;
    }

    return res.json(result);
  } catch (err) {
    console.error('Error in /navbar/user-info:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
