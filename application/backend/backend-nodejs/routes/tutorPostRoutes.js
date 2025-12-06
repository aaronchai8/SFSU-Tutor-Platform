// routes/tutorPostRoutes.js
const router = require("express").Router();
const pool = require("../db");

// From your authMiddleware.js
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

/**
 * Helper: basic required-field check
 */
const requireFields = (body, fields) => {
  const missing = [];
  for (const f of fields) {
    if (
      body[f] === undefined ||
      body[f] === null ||
      (typeof body[f] === "string" && body[f].trim() === "")
    ) {
      missing.push(f);
    }
  }
  return missing;
};


router.post("/posts", verifyToken, requireRole("Tutor"), async (req, res) => {
  try {
    // req.user comes from authMiddleware.js (decoded token)
    if (!req.user || !req.user.user_id) {
      return res.status(401).json({ error: "Invalid user in token." });
    }

    const tutorId = req.user.user_id; // <-- from JWT
    const {
      department,
      course_no,
      professor,
      description,
      session_type,
      location,
      start_date,
      end_date,
      schedule = [],
    } = req.body;

    // 1) Required fields based on schema
    const missing = requireFields(req.body, [
      "department",
      "course_no",
      "professor",
      "description",
      "session_type",
      "start_date",
      "end_date",
    ]);

    if (missing.length > 0) {
      return res
        .status(400)
        .json({ error: `Missing required fields: ${missing.join(", ")}` });
    }

    // 2) Validate session_type
    const validSessionTypes = ["In-Person", "Zoom"];
    if (!validSessionTypes.includes(session_type)) {
      return res
        .status(400)
        .json({ error: "session_type must be 'In-Person' or 'Zoom'" });
    }

    // 3) Validate date order
    if (new Date(start_date) > new Date(end_date)) {
      return res
        .status(400)
        .json({ error: "start_date cannot be later than end_date" });
    }

    // 4) Validate schedule entries if provided
    const scheduleArray = Array.isArray(schedule) ? schedule : [];
    for (const s of scheduleArray) {
      if (!s.weekday || !s.start_time || !s.end_time) {
        return res.status(400).json({
          error:
            "Each schedule entry must include weekday, start_time, and end_time",
        });
      }
    }

    let connection;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      // 5) Insert into tutor_posts
      //    approval_status defaults to 'Pending' (no need to set here)
      const [postResult] = await connection.execute(
        `INSERT INTO tutor_posts
          (tutor_id, department, course_no, professor, description,
           session_type, location, start_date, end_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tutorId,
          department,
          course_no,
          professor,
          description,
          session_type,
          location || null, // allow NULL for Zoom
          start_date,
          end_date,
        ]
      );

      const postId = postResult.insertId;

      // 6) Insert schedule rows (if any)
      for (const s of scheduleArray) {
        await connection.execute(
          `INSERT INTO schedule (post_id, weekday, start_time, end_time)
           VALUES (?, ?, ?, ?)`,
          [postId, s.weekday, s.start_time, s.end_time]
        );
      }

      await connection.commit();

      return res.status(201).json({
        message: "Tutor post created. Waiting for admin approval.",
        post_id: postId,
      });
    } catch (err) {
      console.error("Error creating tutor post:", err);
      if (connection) await connection.rollback();
      return res.status(500).json({ error: "Database error" });
    } finally {
      if (connection) connection.release();
    }
  } catch (outerErr) {
    console.error("Unexpected error in /api/posts:", outerErr);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
