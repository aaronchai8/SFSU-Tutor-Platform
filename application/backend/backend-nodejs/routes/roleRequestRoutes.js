const router = require("express").Router();
const pool = require("../db");

const { verifyToken } = require('../middleware/authMiddleware');

/**
 * POST /api/role-requests
 * Student submits a request to become a Tutor.
 * Uses: role_requests table
 */
router.post('/role-requests', verifyToken, async (req, res) => {
  try {
    const userId = req.user.user_id;  
    const { reason } = req.body;

    const [userRows] = await db.query(
      'SELECT role FROM users WHERE user_id = ?',
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const currentRole = userRows[0].role;

    
    if (currentRole === 'Tutor' || currentRole === 'Admin') {
      return res.status(400).json({
        error: 'You already have Tutor or higher privileges.'
      });
    }

   
    const [existingRequests] = await db.query(
      `SELECT role_request_id
       FROM role_requests
       WHERE user_id = ? AND status = 'Pending'`,
      [userId]
    );

    if (existingRequests.length > 0) {
      return res.status(400).json({
        error: 'You already have a pending role request.'
      });
    }

    
    const [result] = await db.query(
      `INSERT INTO role_requests (user_id, reason, status)
       VALUES (?, ?, 'Pending')`,
      [userId, reason || null]
    );

    return res.status(201).json({
      message: 'Role request submitted successfully.',
      role_request_id: result.insertId
    });
  } catch (err) {
    console.error('Error in POST /role-requests:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;