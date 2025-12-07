const router = require("express").Router();
const pool = require("../db");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

/**
 * POST /api/post-requests
 * Body: { post_id }
 * Role: Student
 */
router.post("/post-requests", verifyToken, requireRole("Student"), async (req, res) => {
  const studentId = req.user.user_id;
  const { post_id } = req.body;

  if (!post_id) {
    return res.status(400).json({ error: "post_id is required" });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    // 1) Check the tutor post exists, is Approved, and still Open
    const [postRows] = await conn.execute(
      `
      SELECT post_id, tutor_id, status, approval_status
      FROM tutor_posts
      WHERE post_id = ?
      FOR UPDATE
      `,
      [post_id]
    );

    if (postRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Tutor post not found" });
    }

    const post = postRows[0];

    if (post.approval_status !== "Approved") {
      await conn.rollback();
      return res.status(400).json({ error: "Tutor post is not approved yet" });
    }

    if (post.status !== "Open") {
      await conn.rollback();
      return res.status(400).json({ error: "Tutor post is not open" });
    }

    if (post.tutor_id === studentId) {
      await conn.rollback();
      return res.status(400).json({ error: "You cannot request your own tutor post" });
    }

    // 2) Prevent duplicate active requests from same student
    const [existingReq] = await conn.execute(
      `
      SELECT request_id, status
      FROM post_requests
      WHERE post_id = ? AND student_id = ?
        AND status IN ('Pending', 'Accepted')
      `,
      [post_id, studentId]
    );

    if (existingReq.length > 0) {
      await conn.rollback();
      return res.status(400).json({
        error: "You already have a pending or accepted request for this post",
      });
    }

    // 3) Create new post_request
    const [insertResult] = await conn.execute(
      `
      INSERT INTO post_requests (post_id, student_id)
      VALUES (?, ?)
      `,
      [post_id, studentId]
    );

    const requestId = insertResult.insertId;

    await conn.commit();
    return res.status(201).json({
      message: "Request sent to tutor",
      request_id: requestId,
    });
  } catch (err) {
    console.error("Error creating post_request:", err);
    if (conn) await conn.rollback();
    return res.status(500).json({ error: "Database error" });
  } finally {
    if (conn) conn.release();
  }
});

/**
 * PATCH /api/post-requests/:id/decision
 * Body: { decision: 'Accepted' | 'Denied' }
 * Role: Tutor (must own the tutor_post)
 */
router.patch(
  "/post-requests/:id/decision",
  verifyToken,
  requireRole("Tutor"),
  async (req, res) => {
    const tutorId = req.user.user_id;
    const requestId = req.params.id;
    const { decision } = req.body || {};

    if (!["Accepted", "Denied"].includes(decision)) {
      return res
        .status(400)
        .json({ error: "decision must be 'Accepted' or 'Denied'" });
    }

    let conn;
    try {
      conn = await pool.getConnection();
      await conn.beginTransaction();

      // 1) Load request + its post, lock for update
      const [rows] = await conn.execute(
        `
        SELECT pr.request_id,
               pr.post_id,
               pr.student_id,
               pr.status        AS request_status,
               tp.tutor_id,
               tp.status        AS post_status,
               tp.approval_status
        FROM post_requests pr
        JOIN tutor_posts tp ON pr.post_id = tp.post_id
        WHERE pr.request_id = ?
        FOR UPDATE
        `,
        [requestId]
      );

      if (rows.length === 0) {
        await conn.rollback();
        return res.status(404).json({ error: "Post request not found" });
      }

      const reqRow = rows[0];

      // Only the tutor who owns the post can decide
      if (reqRow.tutor_id !== tutorId) {
        await conn.rollback();
        return res.status(403).json({ error: "Not authorized to modify this request" });
      }

      if (reqRow.request_status !== "Pending") {
        await conn.rollback();
        return res.status(400).json({ error: "This request is not pending" });
      }

      if (reqRow.approval_status !== "Approved") {
        await conn.rollback();
        return res.status(400).json({ error: "Tutor post is not approved" });
      }

      // If accepting: ensure no other accepted request exists for this post
      if (decision === "Accepted") {
        const [acceptedRows] = await conn.execute(
          `
          SELECT COUNT(*) AS cnt
          FROM post_requests
          WHERE post_id = ? AND status = 'Accepted'
          `,
          [reqRow.post_id]
        );

        if (acceptedRows[0].cnt > 0) {
          await conn.rollback();
          return res.status(400).json({
            error: "This post already has an accepted student",
          });
        }

        // 2a) Mark this request as Accepted
        await conn.execute(
          `
          UPDATE post_requests
          SET status = 'Accepted'
          WHERE request_id = ?
          `,
          [requestId]
        );

        // 3a) Mark tutor_posts as Filled
        await conn.execute(
          `
          UPDATE tutor_posts
          SET status = 'Filled'
          WHERE post_id = ?
          `,
          [reqRow.post_id]
        );
      } else {
        // decision === 'Denied'
        await conn.execute(
          `
          UPDATE post_requests
          SET status = 'Denied'
          WHERE request_id = ?
          `,
          [requestId]
        );
        // tutor_posts.status stays as-is (Open)
      }

      await conn.commit();
      return res.json({
        message: `Request ${decision.toLowerCase()}`,
        request_id: Number(requestId),
      });
    } catch (err) {
      console.error("Error deciding post_request:", err);
      if (conn) await conn.rollback();
      return res.status(500).json({ error: "Database error" });
    } finally {
      if (conn) conn.release();
    }
  }
);

module.exports = router;
