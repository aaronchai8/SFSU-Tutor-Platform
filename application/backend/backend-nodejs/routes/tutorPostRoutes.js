const router = require("express").Router();
const pool = require("../db");

const { verifyToken } = require('../middleware/authMiddleware');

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
  

router.post("/posts", verifyToken, async (req, res) => {
  console.log("DEBUG tutor:", req.user);
  const tutorId = req.user.user_id;   // from JWT payload
  const userRole = req.user.role;     // "Tutor", "Student", "Admin"
 

  if (userRole !== "Tutor") {
    return res.status(403).json({ error: "Only tutors can create tutor posts" });
  }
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

  // 1) Required fields based on your schema :contentReference[oaicite:0]{index=0}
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

  // 3) Optional: validate date order
  if (new Date(start_date) > new Date(end_date)) {
    return res
      .status(400)
      .json({ error: "start_date cannot be later than end_date" });
  }

  // 4) Optional: validate schedule items
  for (const s of schedule) {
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

    // 5) Insert into tutor_posts (approval_status defaults to 'Pending')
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
        location || null, // allow null for Zoom
        start_date,
        end_date,
      ]
    );

    const postId = postResult.insertId;

    // 6) Insert schedule rows (if provided)
    for (const s of schedule) {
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
});

module.exports = router;
