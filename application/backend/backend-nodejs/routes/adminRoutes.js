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

// role_requests
/**
 * GET /api/admin/role-requests
 * List tutor role requests (default: Pending)
 */
router.get('/role-requests', async (req, res) => {
  const status = req.query.status || 'Pending'; // Pending | Approved | Denied

  try {
    const [rows] = await pool.execute(
      `
      SELECT
        rr.role_request_id,
        rr.user_id,
        rr.submission_date,
        rr.status,
        rr.reason,
        u.name  AS student_name,
        u.email AS student_email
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

    // 1) Lock the role_request row
    const [reqRows] = await conn.execute(
      `
      SELECT
        rr.role_request_id,
        rr.user_id,
        rr.status,
        rr.reason
      FROM role_requests rr
      WHERE rr.role_request_id = ?
      FOR UPDATE
      `,
      [requestId]
    );

    if (reqRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Role request not found' });
    }

    const request = reqRows[0];
    const studentId = request.user_id;

    // 2) role_requests.status
    await conn.execute(
      `
      UPDATE role_requests
      SET status = ?
      WHERE role_request_id = ?
      `,
      [decision, requestId]
    );

    // 3) If Approved then promote user to Tutor
    if (decision === 'Approved') {
      await conn.execute(
        `
        UPDATE users
        SET role = 'Tutor'
        WHERE user_id = ?
        `,
        [studentId]
      );
    }

    // 4) Log into admin_actions
    await conn.execute(
      `
      INSERT INTO admin_actions (user_id, target_id, action_type, reason)
      VALUES (?, ?, ?, ?)
      `,
      [
        adminId,
        requestId,
        decision === 'Approved' ? 'ApproveRoleRequest' : 'DenyRoleRequest',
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

// tutor_posts

/**
 * GET /api/admin/tutor-posts
 * Query param: status = Pending | Approved | Denied  (mapped to approval_status)
 */
router.get('/tutor-posts', async (req, res) => {
  const approvalStatus = req.query.status || 'Pending';

  try {
    const [rows] = await pool.execute(
      `
      SELECT
        tp.post_id,
        tp.tutor_id,
        tp.status               AS post_status,           -- Open/Filled/Closed
        tp.approval_status,                              -- Pending/Approved/Denied
        tp.start_date,
        tp.end_date,
        tp.session_type,
        tp.location,
        tp.description,
        tp.department,
        tp.course_no,
        tp.professor,
        tp.created_at,
        u.name  AS tutor_name,
        u.email AS tutor_email,

        -- Optional: aliases to make frontend nicer if needed
        CONCAT(tp.department, ' ', COALESCE(tp.course_no, '')) AS subject_display,
        CONCAT(DATE_FORMAT(tp.start_date, '%Y-%m-%d'),
               ' - ',
               DATE_FORMAT(tp.end_date, '%Y-%m-%d'))      AS availability_display
      FROM tutor_posts tp
      JOIN users u ON tp.tutor_id = u.user_id
      WHERE tp.approval_status = ?
      ORDER BY tp.created_at DESC
      `,
      [approvalStatus]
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
 * Updates approval_status ONLY. (status Open/Filled/Closed is for normal lifecycle)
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

    // 1) Check post exists & lock the row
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

    // 2) Update approval_status
    await conn.execute(
      `
      UPDATE tutor_posts
      SET approval_status = ?
      WHERE post_id = ?
      `,
      [decision, postId]
    );

    // 3) Log into admin_actions
    await conn.execute(
      `
      INSERT INTO admin_actions (user_id, target_id, action_type, reason)
      VALUES (?, ?, ?, ?)
      `,
      [
        adminId,
        postId,
        decision === 'Approved' ? 'ApproveTutorPost' : 'DenyTutorPost',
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

