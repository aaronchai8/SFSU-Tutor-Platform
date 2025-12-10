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
    res.status(404).json({ error: "Session (post_request) not found" });
    return null;
  }

  const row = rows[0];

  // Must be accepted and approved → this is our "session"
  if (row.request_status !== "Accepted" || row.approval_status !== "Approved") {
    res
      .status(400)
      .json({ error: "Messages allowed only for accepted, approved sessions" });
    return null;
  }

  // Only tutor or student in this request can access
  if (userId !== row.tutor_id && userId !== row.student_id) {
    res.status(403).json({ error: "You are not part of this session" });
    return null;
  }

  return {
    request_id: row.request_id,
    tutor_id: row.tutor_id,
    student_id: row.student_id,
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

    // 4) Insert the message (is_read defaults to 0)
    const [insertResult] = await conn.execute(
      `
      INSERT INTO messages (sender_id, recipient_id, request_id, content, is_read)
      VALUES (?, ?, ?, ?, 0)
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
        m.timestamp,
        m.is_read,
        m.edited_at,
        u_sender.name AS sender_name,
        u_sender.profile_pic AS sender_avatar,
        u_recipient.name AS recipient_name
      FROM messages m
      LEFT JOIN users u_sender ON m.sender_id = u_sender.user_id
      LEFT JOIN users u_recipient ON m.recipient_id = u_recipient.user_id
      WHERE m.request_id = ?
      ORDER BY m.timestamp ASC, m.message_id ASC
      `,
      [requestId]
    );

    // Mark messages as read when recipient views them
    await conn.execute(
      `
      UPDATE messages
      SET is_read = 1
      WHERE request_id = ? AND recipient_id = ? AND is_read = 0
      `,
      [requestId, userId]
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

// PATCH /api/messages/:messageId - Update a message (edit content)
router.patch("/messages/:messageId", verifyToken, async (req, res) => {
  const userId = req.user.user_id;
  const messageId = req.params.messageId;
  const { content } = req.body || {};

  if (!content || typeof content !== "string" || content.trim() === "") {
    return res.status(400).json({ error: "content is required and cannot be empty" });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    // 1) Load message and verify ownership
    const [messageRows] = await conn.execute(
      `
      SELECT
        m.message_id,
        m.sender_id,
        m.request_id,
        pr.status AS request_status,
        tp.approval_status
      FROM messages m
      JOIN post_requests pr ON m.request_id = pr.request_id
      JOIN tutor_posts tp ON pr.post_id = tp.post_id
      WHERE m.message_id = ?
      FOR UPDATE
      `,
      [messageId]
    );

    if (messageRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Message not found" });
    }

    const message = messageRows[0];

    // 2) Only the sender can edit their message
    if (message.sender_id !== userId) {
      await conn.rollback();
      return res.status(403).json({ error: "You can only edit your own messages" });
    }

    // 3) Verify session is still valid (accepted and approved)
    if (message.request_status !== "Accepted" || message.approval_status !== "Approved") {
      await conn.rollback();
      return res.status(400).json({ 
        error: "Cannot edit messages for sessions that are not accepted and approved" 
      });
    }

    // 4) Update message content and set edited_at timestamp
    await conn.execute(
      `
      UPDATE messages
      SET content = ?, edited_at = NOW()
      WHERE message_id = ?
      `,
      [content.trim(), messageId]
    );

    await conn.commit();

    return res.json({
      message: "Message updated successfully",
      message_id: messageId,
    });
  } catch (err) {
    console.error("Error updating message:", err);
    if (conn) await conn.rollback();
    return res.status(500).json({ error: "Database error" });
  } finally {
    if (conn) conn.release();
  }
});

// PATCH /api/messages/:messageId/read - Mark message as read
router.patch("/messages/:messageId/read", verifyToken, async (req, res) => {
  const userId = req.user.user_id;
  const messageId = req.params.messageId;

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    // 1) Load message and verify recipient
    const [messageRows] = await conn.execute(
      `
      SELECT message_id, recipient_id
      FROM messages
      WHERE message_id = ?
      FOR UPDATE
      `,
      [messageId]
    );

    if (messageRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Message not found" });
    }

    const message = messageRows[0];

    // 2) Only recipient can mark as read
    if (message.recipient_id !== userId) {
      await conn.rollback();
      return res.status(403).json({ error: "You can only mark your own received messages as read" });
    }

    // 3) Update is_read status
    await conn.execute(
      `
      UPDATE messages
      SET is_read = 1
      WHERE message_id = ?
      `,
      [messageId]
    );

    await conn.commit();

    return res.json({
      message: "Message marked as read",
      message_id: messageId,
    });
  } catch (err) {
    console.error("Error marking message as read:", err);
    if (conn) await conn.rollback();
    return res.status(500).json({ error: "Database error" });
  } finally {
    if (conn) conn.release();
  }
});

module.exports = router;
