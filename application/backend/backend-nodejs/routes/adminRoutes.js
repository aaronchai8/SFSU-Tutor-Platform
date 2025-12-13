// routes/adminRoutes.js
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
 * List tutor role requests (default: Pending)
 * Uses Team03 tables: role_requests + users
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
      JOIN users u ON u.user_id = rr.user_id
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
 *
 * tables:
 * - role_requests (status)
 * - users (role)  [promote to Tutor when approved]
 * - admin_actions (log)
 */
router.patch('/role-requests/:id/decision', async (req, res) => {
  const requestId = req.params.id;
  const { decision, reason } = req.body || {};
  const adminId = getAdminId(req);

  if (!['Approved', 'Denied'].includes(decision)) {
    return res.status(400).json({ error: 'decision must be Approved or Denied' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1) Lock role request row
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

    const request = reqRows[0];
    const userId = request.user_id;

    // 2) Update role request status
    await conn.execute(
      `
      UPDATE role_requests
      SET status = ?
      WHERE role_request_id = ?
      `,
      [decision, requestId]
    );

    // 3) If Approved → promote user role to Tutor
    if (decision === 'Approved') {
      await conn.execute(
        `
        UPDATE users
        SET role = 'Tutor'
        WHERE user_id = ?
        `,
        [userId]
      );
    }

    // 4) Log admin action
    await conn.execute(
      `
      INSERT INTO admin_actions (admin_id, target_id, action_type, reason)
      VALUES (?, ?, ?, ?)
      `,
      [
        adminId,
        requestId,
        decision === 'Approved' ? 'Approve' : 'Deny',
        reason || null,
      ]
    );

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
 * Admin review of tutor posts (Pending by default)
 *
 * tables: tutor_posts + users
 */
router.get('/tutor-posts', async (req, res) => {
  const status = req.query.status || 'Pending';

  try {
    const [rows] = await pool.execute(
      `
      SELECT
        tp.post_id,
        tp.tutor_id,
        tp.department,
        tp.course_no,
        tp.session_type,
        tp.location,
        tp.start_date,
        tp.end_date,
        tp.professor,
        tp.description,
        tp.status,
        tp.approval_status,
        tp.created_at,
        u.name AS tutor_name,
        u.email AS tutor_email,
        u.profile_pic
      FROM tutor_posts tp
      JOIN users u ON u.user_id = tp.tutor_id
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
 * Body: { decision: 'Approved' | 'Denied', reason?: string }
 *
 * tables:
 * - tutor_posts (approval_status)
 * - admin_actions (log)
 */
router.patch('/tutor-posts/:id/decision', async (req, res) => {
  const postId = req.params.id;
  const { decision, reason } = req.body || {};
  const adminId = getAdminId(req);

  if (!['Approved', 'Denied'].includes(decision)) {
    return res.status(400).json({ error: 'decision must be Approved or Denied' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1) Lock post row
    const [postRows] = await conn.execute(
      `
      SELECT post_id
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

    // 2) Update approval status (and optionally admin reason if your table later adds it)
    await conn.execute(
      `
      UPDATE tutor_posts
      SET approval_status = ?
      WHERE post_id = ?
      `,
      [decision, postId]
    );

    // 3) Log admin action
    await conn.execute(
      `
      INSERT INTO admin_actions (admin_id, target_id, action_type, reason)
      VALUES (?, ?, ?, ?)
      `,
      [
        adminId,
        postId,
        decision === 'Approved' ? 'Approve' : 'Deny',
        reason || null,
      ]
    );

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

