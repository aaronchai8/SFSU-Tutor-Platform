const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verifyToken } = require("../middleware/authMiddleware");


async function loadSessionForUser(conn, req, res, requestId, userId) {
  const [rows] = await conn.execute(
    `
    SELECT
      pr.request_id,
      pr.status          AS request_status,
      pr.student_id,
      tp.tutor_id,
      tp.approval_status
    FROM post_requests pr
    JOIN tutor_posts tp ON tp.post_id = pr.post_id
    WHERE pr.request_id = ?
    FOR UPDATE
    `,
    [requestId]
  );

  if (rows.length === 0) {
    res.status(404).json({ error: "Post request not found" });
    return null;
  }

  const row = rows[0];

  // Allow messaging for Pending OR Accepted
  if (!["Pending", "Accepted"].includes(row.request_status)) {
    res.status(400).json({
      error: "Messages allowed only for pending or accepted requests",
    });
    return null;
  }

  // If accepted, tutor post must still be approved
  if (
    row.request_status === "Accepted" &&
    row.approval_status !== "Approved"
  ) {
    res.status(400).json({
      error: "Session is not approved",
    });
    return null;
  }

  // Only tutor or student involved
  if (userId !== row.tutor_id && userId !== row.student_id) {
    res.status(403).json({ error: "You are not part of this request" });
    return null;
  }

  return {
    request_id: row.request_id,
    tutor_id: row.tutor_id,
    student_id: row.student_id,
    request_status: row.request_status,
  };
}



router.post("/messages", verifyToken, async (req, res) => {
  const senderId = req.user.user_id;
  const { request_id, content } = req.body || {};

  if (!request_id) {
    return res.status(400).json({ error: "request_id is required" });
  }
  if (!content || typeof content !== "string" || content.trim() === "") {
    return res.status(400).json({ error: "content is required" });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    // 1) Load session and validate that this user belongs to it
    const session = await loadSessionForUser(conn, req, res, request_id, senderId);
    if (!session) {
      await conn.rollback();
      return; // response already sent
    }

    const { tutor_id, student_id } = session;

    // Determine recipient
    let recipientId;
    if (senderId === tutor_id) {
      recipientId = student_id;
    } else if (senderId === student_id) {
      recipientId = tutor_id;
    } else {
      await conn.rollback();
      return res.status(403).json({ error: "You are not part of this session" });
    }

    // 2) Enforce MAX 2 messages per session
    const [totalRows] = await conn.execute(
      `
      SELECT COUNT(*) AS total_count
      FROM messages
      WHERE request_id = ?
      `,
      [request_id]
    );
    const totalCount = totalRows[0].total_count;

    if (totalCount >= 2) {
      await conn.rollback();
      return res
        .status(400)
        .json({ error: "This session already reached the 2-message limit" });
    }

    // 3) Enforce MAX 1 message per user per session
    const [userRows] = await conn.execute(
      `
      SELECT COUNT(*) AS user_count
      FROM messages
      WHERE request_id = ? AND sender_id = ?
      `,
      [request_id, senderId]
    );
    const userCount = userRows[0].user_count;

    if (userCount >= 1) {
      await conn.rollback();
      return res.status(400).json({
        error: "You have already sent your message for this session",
      });
    }

    // 4) Insert the message
    const [insertResult] = await conn.execute(
      `
      INSERT INTO messages (sender_id, recipient_id, request_id, content)
      VALUES (?, ?, ?, ?)
      `,
      [senderId, recipientId, request_id, content.trim()]
    );

    await conn.commit();

    return res.status(201).json({
      message: "Message sent",
      message_id: insertResult.insertId,
    });
  } catch (err) {
    console.error("Error sending message:", err);
    if (conn) await conn.rollback();
    return res.status(500).json({ error: "Database error" });
  } finally {
    if (conn) conn.release();
  }
});


router.get("/messages/:requestId", verifyToken, async (req, res) => {
  const userId = req.user.user_id;
  const requestId = req.params.requestId;

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    // Validate session & membership (no need for FOR UPDATE here, but we reuse helper)
    const session = await loadSessionForUser(conn, req, res, requestId, userId);
    if (!session) {
      await conn.rollback();
      return;
    }

    const [rows] = await conn.execute(
      `
      SELECT
        m.message_id,
        m.sender_id,
        m.recipient_id,
        m.content,
        m.timestamp
      FROM messages m
      WHERE m.request_id = ?
      ORDER BY m.timestamp ASC, m.message_id ASC
      `,
      [requestId]
    );

    await conn.commit();
    return res.json(rows);
  } catch (err) {
    console.error("Error fetching messages:", err);
    if (conn) await conn.rollback();
    return res.status(500).json({ error: "Database error" });
  } finally {
    if (conn) conn.release();
  }
});

module.exports = router;
