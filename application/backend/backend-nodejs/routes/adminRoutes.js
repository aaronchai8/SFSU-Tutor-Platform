const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// All admin endpoints require: logged in + Admin role
router.use(verifyToken);
router.use(requireRole('Admin'));

// Helper to get admin id from JWT
function getAdminId(req) {
  return req.user?.user_id || null;
}

/**
 * GET /api/admin/role-requests
 * List role requests by status 
 */
router.get('/role-requests', async (req, res) => {
  const status = req.query.status || 'Pending';

  try {
    const [rows] = await pool.execute(
      `
      SELECT
        rr.role_request_id,
        rr.user_id,
        rr.reason,
        rr.status,
        rr.submission_date,
        u.name,
        u.email,
        u.profile_pic
      FROM role_requests rr
      JOIN users u ON rr.user_id = u.user_id
      WHERE rr.status = ?
      ORDER BY rr.submission_date DESC
      `,
      [status]
    );

    return res.json(rows);
  } catch (err) {
    console.error('Error fetching role requests:', err);
    return res.status(500).json({ error: 'Failed to fetch role requests' });
  }
});

/**
 * PATCH /api/admin/role-requests/:id/decision
 * Body: { decision: 'Approved' | 'Denied', reason?: string }
 */
router.patch('/role-requests/:id/decision', async (req, res) => {
  const requestId = req.params.id;
  const { decision } = req.body || {};
  const adminId = getAdminId(req);

  if (!['Approved', 'Denied'].includes(decision)) {
    return res.status(400).json({ error: 'decision must be Approved or Denied' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // lock request
    const [reqRows] = await conn.execute(
      `
      SELECT role_request_id, user_id, status
      FROM role_requests
      WHERE role_request_id = ?
      FOR UPDATE
      `,
      [requestId]
    );

    if (reqRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Role request not found' });
    }

    const roleReq = reqRows[0];
    if (roleReq.status !== 'Pending') {
      await conn.rollback();
      return res.status(400).json({ error: 'Role request is not Pending' });
    }

    // update role_requests status
    await conn.execute(
      `
      UPDATE role_requests
      SET status = ?
      WHERE role_request_id = ?
      `,
      [decision, requestId]
    );

    // if approved -> promote user role to Tutor
    if (decision === 'Approved') {
      await conn.execute(
        `
        UPDATE users
        SET role = 'Tutor'
        WHERE user_id = ?
        `,
        [roleReq.user_id]
      );
    }

    // optional admin action log 
    try {
      await conn.execute(
        `
        INSERT INTO admin_actions (admin_id, action_type, target_id, target_table, created_at)
        VALUES (?, ?, ?, ?, NOW())
        `,
        [adminId, decision === 'Approved' ? 'Approve' : 'Deny', requestId, 'role_requests']
      );
    } catch (logErr) {
      // don't fail the whole request if logging table is different
      console.warn('admin_actions log skipped:', logErr.message);
    }

    await conn.commit();
    return res.json({ success: true, decision });
  } catch (err) {
    console.error('Error deciding role request:', err);
    await conn.rollback();
    return res.status(500).json({ error: 'Failed to update role request' });
  } finally {
    conn.release();
  }
});

/**
 * GET /api/admin/tutor-posts
 * Admin review of tutor posts by approval_status (default: Pending)
 */
router.get('/tutor-posts', async (req, res) => {
  const status = req.query.status || 'Pending';

  try {
    const [rows] = await pool.execute(
      `
      SELECT
        tp.post_id,
        tp.tutor_id,
        tp.course_no,
        tp.department,
        tp.session_type,
        tp.start_date,
        tp.end_date,
        tp.location,
        tp.description,
        tp.status,
        tp.approval_status,
        tp.created_at,
        u.name AS tutor_name,
        u.email AS tutor_email,
        u.profile_pic AS tutor_profile_pic
      FROM tutor_posts tp
      JOIN users u ON tp.tutor_id = u.user_id
      WHERE tp.approval_status = ?
      ORDER BY tp.created_at DESC
      `,
      [status]
    );

    return res.json(rows);
  } catch (err) {
    console.error('Error fetching tutor posts:', err);
    return res.status(500).json({ error: 'Failed to fetch tutor posts' });
  }
});

/**
 * PATCH /api/admin/tutor-posts/:id/decision
 * Body: { decision: 'Approved' | 'Denied' }
 */
router.patch('/tutor-posts/:id/decision', async (req, res) => {
  const postId = req.params.id;
  const { decision } = req.body || {};
  const adminId = getAdminId(req);

  if (!['Approved', 'Denied'].includes(decision)) {
    return res.status(400).json({ error: 'decision must be Approved or Denied' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // lock post
    const [postRows] = await conn.execute(
      `
      SELECT post_id, approval_status
      FROM tutor_posts
      WHERE post_id = ?
      FOR UPDATE
      `,
      [postId]
    );

    if (postRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Tutor post not found' });
    }

    if (postRows[0].approval_status !== 'Pending') {
      await conn.rollback();
      return res.status(400).json({ error: 'Tutor post is not Pending' });
    }

    // update approval_status
    await conn.execute(
      `
      UPDATE tutor_posts
      SET approval_status = ?
      WHERE post_id = ?
      `,
      [decision, postId]
    );

    // optional admin action log 
    try {
      await conn.execute(
        `
        INSERT INTO admin_actions (admin_id, action_type, target_id, target_table, created_at)
        VALUES (?, ?, ?, ?, NOW())
        `,
        [adminId, decision === 'Approved' ? 'Approve' : 'Deny', postId, 'tutor_posts']
      );
    } catch (logErr) {
      console.warn('admin_actions log skipped:', logErr.message);
    }

    await conn.commit();
    return res.json({ success: true, decision });
  } catch (err) {
    console.error('Error deciding tutor post:', err);
    await conn.rollback();
    return res.status(500).json({ error: 'Failed to update tutor post' });
  } finally {
    conn.release();
  }
});

module.exports = router;

