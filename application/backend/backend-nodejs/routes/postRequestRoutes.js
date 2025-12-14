const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");


router.post(
  "/post-requests",
  verifyToken,
  async (req, res) => {
    const studentId = req.user.user_id;
    const userRole = req.user.role;
    const { post_id, message } = req.body || {};

    if (userRole !== 'Student' && userRole !== 'Tutor') {
      return res.status(403).json({
        error: "Forbidden: Only active users (Students/Tutors) can submit requests."
      });
    }

    if (!post_id) {
      return res.status(400).json({ error: "post_id is required" });
    }

    let conn;
    try {
      conn = await pool.getConnection();
      await conn.beginTransaction();

      // 1) Lock tutor post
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
        return res.status(400).json({ error: "Tutor post is not open for new requests" });
      }

      if (post.tutor_id === studentId) {
        await conn.rollback();
        return res.status(400).json({ error: "You cannot request your own tutor post" });
      }

      // 2) Prevent duplicate active requests
      const [existing] = await conn.execute(
        `
        SELECT request_id
        FROM post_requests
        WHERE post_id = ? AND student_id = ?
          AND status IN ('Pending', 'Accepted')
        `,
        [post_id, studentId]
      );

      if (existing.length > 0) {
        await conn.rollback();
        return res.status(400).json({
          error: "You already have a pending or accepted request for this tutor post",
        });
      }

      // 3) Create post request
      const [insertResult] = await conn.execute(
        `
        INSERT INTO post_requests (post_id, student_id)
        VALUES (?, ?)
        `,
        [post_id, studentId]
      );

      const requestId = insertResult.insertId;

      // 4) OPTIONAL initial message
      if (message && typeof message === "string" && message.trim() !== "") {
        await conn.execute(
          `
          INSERT INTO messages (sender_id, recipient_id, request_id, content)
          VALUES (?, ?, ?, ?)
          `,
          [studentId, post.tutor_id, requestId, message.trim()]
        );
      }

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
  }
);

// Helper function to format date
const formatDateLong = (dateStr) => {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

// Helper function to format time to 12-hour
const formatTime12 = (timeStr) => {
  if (!timeStr) return "";
  const [hourStr, min] = timeStr.split(":");
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${min} ${ampm}`;
};

// GET endpoint for tutors to fetch their requests
router.get(
  "/post-requests/tutor",
  verifyToken,
  requireRole("Tutor"),
  async (req, res) => {
    const tutorId = req.user.user_id;
    const { status } = req.query || {};

    try {
      let query = `
        SELECT 
          pr.request_id,
          pr.post_id,
          pr.status AS request_status,
          pr.created_at,
          tp.department,
          tp.course_no,
          tp.professor,
          tp.location,
          tp.session_type,
          student.user_id AS student_id,
          student.name AS student_name,
          student.profile_pic AS student_image,
          m.content AS message,
          s.weekday,
          s.start_time,
          s.end_time
        FROM post_requests pr
        JOIN tutor_posts tp ON pr.post_id = tp.post_id
        JOIN users student ON student.user_id = pr.student_id
        LEFT JOIN schedule s ON s.post_id = tp.post_id
        LEFT JOIN messages m
          ON m.request_id = pr.request_id
          AND m.sender_id = pr.student_id
        WHERE tp.tutor_id = ?
      `;

      const params = [tutorId];

      // Filter by status if provided
      if (status && ["Pending", "Accepted", "Denied"].includes(status)) {
        query += ` AND pr.status = ?`;
        params.push(status);
      }

      query += ` ORDER BY pr.created_at DESC`;

      const [rows] = await pool.execute(query, params);

      // Aggregate requests by request_id
      const requestsMap = {};
      for (const row of rows) {
        if (!requestsMap[row.request_id]) {
          requestsMap[row.request_id] = {
            id: row.request_id,
            post_id: row.post_id,
            subject: `${row.department || ""} ${row.course_no || ""}`.trim(),
            professor: row.professor,
            location: row.location || "TBD",
            session_type: row.session_type || "TBD",
            studentName: row.student_name,
            image: row.student_image || "/public/default.png",
            status: row.request_status.toLowerCase(),
            date: formatDateLong(row.created_at),
            message: null,
            schedule: [],
          };
        }

        if (row.message && !requestsMap[row.request_id].message) {
          requestsMap[row.request_id].message = row.message;
        }

        if (row.weekday && row.start_time && row.end_time) {
          requestsMap[row.request_id].schedule.push(
            `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
          );
        }
      }

      res.json(Object.values(requestsMap));
    } catch (err) {
      console.error("Error fetching tutor requests:", err);
      res.status(500).json({ error: "Database error" });
    }
  }
);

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

      // 1) Load + lock the request and its tutor post
      const [rows] = await conn.execute(
        `
        SELECT
          pr.request_id,
          pr.post_id,
          pr.student_id,
          pr.status          AS request_status,
          tp.tutor_id,
          tp.status          AS post_status,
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
        return res
          .status(403)
          .json({ error: "Not authorized to modify this request" });
      }

      // Request must still be pending
      if (reqRow.request_status !== "Pending") {
        await conn.rollback();
        return res
          .status(400)
          .json({ error: "This request is not pending anymore" });
      }

      // Post must still be approved
      if (reqRow.approval_status !== "Approved") {
        await conn.rollback();
        return res
          .status(400)
          .json({ error: "Tutor post is not approved" });
      }

      if (decision === "Accepted") {
        // 2a) Ensure no other accepted request exists for this post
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
            error: "This tutor post already has an accepted student",
          });
        }

        // 2b) Mark THIS request as Accepted
        await conn.execute(
          `
          UPDATE post_requests
          SET status = 'Accepted'
          WHERE request_id = ?
          `,
          [requestId]
        );

        // 2c) Auto-deny all OTHER pending requests for this post
        await conn.execute(
          `
          UPDATE post_requests
          SET status = 'Denied'
          WHERE post_id = ?
            AND request_id <> ?
            AND status = 'Pending'
          `,
          [reqRow.post_id, requestId]
        );

        // 3) Mark tutor post as Filled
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
        // tutor_posts.status stays as-is (usually Open)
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


// GET endpoint for students to fetch their outgoing requests
router.get(
  "/post-requests/student",
  verifyToken, // Ensure the user is authenticated
  async (req, res) => {
    // 1. Get the authenticated student ID and optional status filter
    const studentId = req.user.user_id;
    const { status } = req.query || {};

    try {
      // 2. Construct SQL query to fetch requests made by this student
      // Join tutor_posts to get the tutor's post info
      // Join users to get tutor's user details
      // Left join schedule to get all associated schedule entries
      let query = `
        SELECT 
          pr.request_id,
          pr.post_id,
          pr.status AS request_status,
          pr.created_at,
          tp.department,
          tp.course_no,
          tp.professor,
          tp.description,
          tp.location,
          tp.session_type,
          tutor.user_id AS tutor_id,
          tutor.name AS tutor_name,
          tutor.profile_pic AS tutor_image,
          s.weekday,
          s.start_time,
          s.end_time
        FROM post_requests pr
        JOIN tutor_posts tp ON pr.post_id = tp.post_id
        JOIN users tutor ON tutor.user_id = tp.tutor_id
        LEFT JOIN schedule s ON s.post_id = tp.post_id
        WHERE pr.student_id = ?
      `;

      const params = [studentId];

      // Apply status filter if provided
      if (status && ["Pending", "Accepted", "Denied"].includes(status)) {
        query += ` AND pr.status = ?`;
        params.push(status);
      }

      query += ` ORDER BY pr.created_at DESC`;

      // Execute the query
      const [rows] = await pool.execute(query, params);

      // 3. Aggregate rows into structured requests
      const requestsMap = {};
      for (const row of rows) {
        // Initialize request entry if it doesn't exist yet
        if (!requestsMap[row.request_id]) {
          requestsMap[row.request_id] = {
            id: row.request_id,
            post_id: row.post_id,
            subject: `${row.department || ""} ${row.course_no || ""}`.trim(),
            professor: row.professor,
            description: row.description || "",
            location: row.location || "TBD",
            session_type: row.session_type || "TBD",
            tutorName: row.tutor_name,
            image: row.tutor_image || "/public/default.png",
            status: row.request_status.toLowerCase(),
            date: formatDateLong(row.created_at),
            message: "",       // Placeholder if messages are added later
            schedule: [],      // Will be populated below
          };
        }

        // Add schedule entries if available
        if (row.weekday && row.start_time && row.end_time) {
          requestsMap[row.request_id].schedule.push(
            `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
          );
        }
      }

      // 4. Send the aggregated requests as JSON
      res.json(Object.values(requestsMap));

    } catch (err) {
      console.error("Error fetching student requests:", err);
      res.status(500).json({ error: "Database error" });
    }
  }
);


module.exports = router;
