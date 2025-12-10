const router = require("express").Router();
const pool = require("../db");

const { verifyToken, requireRole } = require("../middleware/authMiddleware");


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
      //    Set approval_status to 'Pending' so admin can review it
      const [postResult] = await connection.execute(
        `INSERT INTO tutor_posts
          (tutor_id, department, course_no, professor, description,
           session_type, location, start_date, end_date, approval_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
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

      // 6) Insert schedule rows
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

// PATCH /api/tutor/posts/:id - Update an existing tutor post
router.patch("/posts/:id", verifyToken, requireRole("Tutor"), async (req, res) => {
  try {
    if (!req.user || !req.user.user_id) {
      return res.status(401).json({ error: "Invalid user in token." });
    }

    const tutorId = req.user.user_id;
    const postId = req.params.id;
    const {
      department,
      course_no,
      professor,
      description,
      session_type,
      location,
      start_date,
      end_date,
      schedule,
    } = req.body;

    let connection;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      // 1) Verify the post exists and belongs to this tutor
      const [postRows] = await connection.execute(
        `SELECT post_id, tutor_id, approval_status, status
         FROM tutor_posts
         WHERE post_id = ?
         FOR UPDATE`,
        [postId]
      );

      if (postRows.length === 0) {
        await connection.rollback();
        return res.status(404).json({ error: "Tutor post not found." });
      }

      const post = postRows[0];

      if (post.tutor_id !== tutorId) {
        await connection.rollback();
        return res.status(403).json({ error: "You can only update your own posts." });
      }

      // 2) Only allow updates to posts that are Pending or Denied
      //    (Approved posts might need admin re-approval, but we'll allow updates)
      //    If status is Closed or Filled, don't allow updates
      if (post.status === "Closed" || post.status === "Filled") {
        await connection.rollback();
        return res.status(400).json({ 
          error: "Cannot update posts that are Closed or Filled." 
        });
      }

      // 3) Build dynamic UPDATE query for tutor_posts
      const updateFields = [];
      const updateValues = [];

      if (department !== undefined) {
        updateFields.push("department = ?");
        updateValues.push(department);
      }
      if (course_no !== undefined) {
        updateFields.push("course_no = ?");
        updateValues.push(course_no);
      }
      if (professor !== undefined) {
        updateFields.push("professor = ?");
        updateValues.push(professor);
      }
      if (description !== undefined) {
        updateFields.push("description = ?");
        updateValues.push(description);
      }
      if (session_type !== undefined) {
        const validSessionTypes = ["In-Person", "Zoom"];
        if (!validSessionTypes.includes(session_type)) {
          await connection.rollback();
          return res.status(400).json({ 
            error: "session_type must be 'In-Person' or 'Zoom'" 
          });
        }
        updateFields.push("session_type = ?");
        updateValues.push(session_type);
      }
      if (location !== undefined) {
        updateFields.push("location = ?");
        updateValues.push(location || null);
      }
      if (start_date !== undefined) {
        updateFields.push("start_date = ?");
        updateValues.push(start_date);
      }
      if (end_date !== undefined) {
        updateFields.push("end_date = ?");
        updateValues.push(end_date);
      }

      // 4) Validate date order if both dates are being updated
      if (start_date !== undefined && end_date !== undefined) {
        if (new Date(start_date) > new Date(end_date)) {
          await connection.rollback();
          return res.status(400).json({ 
            error: "start_date cannot be later than end_date" 
          });
        }
      } else if (start_date !== undefined || end_date !== undefined) {
        // If only one date is provided, check against existing value
        const existingStart = start_date || post.start_date;
        const existingEnd = end_date || post.end_date;
        if (new Date(existingStart) > new Date(existingEnd)) {
          await connection.rollback();
          return res.status(400).json({ 
            error: "start_date cannot be later than end_date" 
          });
        }
      }

      // 5) If post was previously Denied and is being updated, reset to Pending
      if (post.approval_status === "Denied") {
        updateFields.push("approval_status = 'Pending'");
      }

      // 6) Update tutor_posts if there are fields to update
      if (updateFields.length > 0) {
        updateValues.push(postId);
        await connection.execute(
          `UPDATE tutor_posts
           SET ${updateFields.join(", ")}
           WHERE post_id = ?`,
          updateValues
        );
      }

      // 7) Handle schedule updates if provided
      if (schedule !== undefined) {
        const scheduleArray = Array.isArray(schedule) ? schedule : [];
        
        // Validate schedule entries
        for (const s of scheduleArray) {
          if (!s.weekday || !s.start_time || !s.end_time) {
            await connection.rollback();
            return res.status(400).json({
              error: "Each schedule entry must include weekday, start_time, and end_time",
            });
          }
        }

        // Delete existing schedule entries
        await connection.execute(
          `DELETE FROM schedule WHERE post_id = ?`,
          [postId]
        );

        // Insert new schedule entries
        for (const s of scheduleArray) {
          await connection.execute(
            `INSERT INTO schedule (post_id, weekday, start_time, end_time)
             VALUES (?, ?, ?, ?)`,
            [postId, s.weekday, s.start_time, s.end_time]
          );
        }
      }

      await connection.commit();

      return res.json({
        message: "Tutor post updated successfully.",
        post_id: postId,
      });
    } catch (err) {
      console.error("Error updating tutor post:", err);
      if (connection) await connection.rollback();
      return res.status(500).json({ error: "Database error" });
    } finally {
      if (connection) connection.release();
    }
  } catch (outerErr) {
    console.error("Unexpected error in PATCH /api/tutor/posts/:id:", outerErr);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
