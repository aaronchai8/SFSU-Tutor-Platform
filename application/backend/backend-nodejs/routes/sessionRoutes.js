const router = require("express").Router();
const pool = require("../db");

// IMPORTANT: must import your JWT middleware here.
// const authenticateToken = require('./path/to/your/auth/middleware');

// Mock authentication middleware for development/testing
const mockAuthenticateToken = (req, res, next) => {
    // ID used for  mock run
    const MOCK_USER_ID = 201; 
    req.userId = MOCK_USER_ID; 
    next();
};

// Helper: format time like "3:00 PM"
const formatTime12 = (timeStr) => {
  const [hourStr, min] = timeStr.split(":");
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${min} ${ampm}`;
};

const formatDateLong = (dateStr) => {
  if (!dateStr) return "";
  // Note: Using the date string directly works well if the DB is configured 
    // to return proper date/time strings (like 'YYYY-MM-DD').
  const d = new Date(dateStr); 
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
};

/* ============================================================
    CORE: getSessions
    ============================================================ */
const getSessions = async ({
  userId,
  completed = false,
  roleFilter = "all",
  searchQuery = "",
  sessionType = "",
  weekdayFilter = ""
}) => {
  let dateCondition;
  if (completed) {
    dateCondition = "tp.end_date < CURDATE()";
  } else {
    // ACTIVE sessions: start <= today AND end >= today
    dateCondition = "tp.start_date <= CURDATE() AND tp.end_date >= CURDATE()";
  }

  // roleCondition controls which user we compare to (tutor_id or student_id)
  let roleCondition = "";
  if (roleFilter === "tutor") {
    roleCondition = "tp.tutor_id = ?";
  } else if (roleFilter === "student") {
    roleCondition = "pr.student_id = ?";
  } else {
    roleCondition = "(tp.tutor_id = ? OR pr.student_id = ?)";
  }

  // Important: require post to be approved by admin and request to be accepted.
  let query = `
    SELECT
      tp.post_id AS id,
      tp.department,
      tp.course_no,
      tp.professor,
      tp.location,
      -- Ensure consistency: Alias to '..._str'
      tp.start_date AS start_date_str,
      tp.end_date AS end_date_str,
      tp.session_type,
      tp.description,
      tutor.user_id AS tutor_id,
      tutor.name AS tutor_name,
      tutor.profile_pic AS tutor_image,
      student.user_id AS student_id,
      student.name AS student_name,
      student.profile_pic AS student_image,
      s.weekday,
      s.start_time,
      s.end_time
    FROM tutor_posts tp
    -- require the post to be approved
    JOIN post_requests pr ON pr.post_id = tp.post_id AND pr.status = "Accepted"
    JOIN users tutor ON tutor.user_id = tp.tutor_id
    JOIN users student ON student.user_id = pr.student_id
    LEFT JOIN schedule s ON s.post_id = tp.post_id
    WHERE tp.approval_status = 'Approved'
      AND ${dateCondition}
      AND ${roleCondition}
  `;

  const params = roleFilter === "all" ? [userId, userId] : [userId];

  // search (matches tutor or student name, department, course_no, professor)
  if (searchQuery) {
    const like = `%${searchQuery.toLowerCase()}%`;
    query += `
      AND (
        LOWER(tutor.name) LIKE ? OR
        LOWER(student.name) LIKE ? OR
        LOWER(tp.department) LIKE ? OR
        LOWER(tp.course_no) LIKE ? OR
        LOWER(tp.professor) LIKE ?
      )
    `;
    params.push(like, like, like, like, like);
  }

  // session_type filter (In-Person or Zoom)
  if (sessionType) {
    query += ` AND tp.session_type = ?`;
    params.push(sessionType);
  }

  // weekday filter
  if (weekdayFilter) {
    query += ` AND s.weekday = ?`;
    params.push(weekdayFilter);
  }

  query += ` ORDER BY tp.start_date ASC`;

  const [rows] = await pool.execute(query, params);

  // aggregate schedules under one session object
  const sessions = {};
  for (const row of rows) {
    if (!sessions[row.id]) {
      // Consistent use of _str aliases
      const startDate = row.start_date_str;
      const endDate = row.end_date_str;

      sessions[row.id] = {
        id: row.id,
        tutor: {
          id: row.tutor_id,
          name: row.tutor_name,
          image: row.tutor_image || "/public/default.png"
        },
        student: {
          id: row.student_id,
          name: row.student_name,
          image: row.student_image || "/public/default.png"
        },
        subject: `${row.department || ""} ${row.course_no || ""}`.trim(),
        professor: row.professor,
        location: row.location, // can be null if Zoom
        session_type: row.session_type,
        date_range: `${formatDateLong(startDate)} - ${formatDateLong(endDate)}`,
        schedule: []
      };
    }

    if (row.weekday && row.start_time && row.end_time) {
      sessions[row.id].schedule.push(
        `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
      );
    }
  }

  return Object.values(sessions);
};

/* ============================================================
    ROUTES: JWT SECURED
    ============================================================ */
// Note: must add 'authenticateToken' (or similar middleware) to secure these routes

// Active sessions
router.get("/sessions/active", mockAuthenticateToken, async (req, res) => {
  // Use req.userId (from JWT/middleware), not req.params
  const userId = req.userId; 
  try {
    const sessions = await getSessions({
      userId,
      completed: false,
      roleFilter: req.query.role || "all",
      searchQuery: req.query.q || "",
      sessionType: req.query.session_type || "",
      weekdayFilter: req.query.weekday || ""
    });
    res.json(sessions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

// Completed sessions
router.get("/sessions/completed", mockAuthenticateToken, async (req, res) => {
  // Use req.userId (from JWT/middleware), not req.params
  const userId = req.userId; 
  try {
    const sessions = await getSessions({
      userId,
      completed: true,
      roleFilter: req.query.role || "all",
      searchQuery: req.query.q || "",
      sessionType: req.query.session_type || "",
      weekdayFilter: req.query.weekday || ""
    });
    res.json(sessions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

/* ============================================================
    Tutor: posts awaiting admin approval (FIXED SQL)
    ============================================================ */

router.get("/posts/pending", mockAuthenticateToken, async (req, res) => {
  // Use req.userId (from JWT/middleware), not req.params.tutorId
  const tutorId = req.userId; 
  try {
    const [rows] = await pool.execute(
      `SELECT tp.post_id, tp.department, tp.course_no, tp.professor, tp.location, tp.session_type,
             -- ADDED ALIASES
             tp.start_date AS start_date_str, tp.end_date AS end_date_str,
             s.weekday, s.start_time, s.end_time
       FROM tutor_posts tp
       LEFT JOIN schedule s ON s.post_id = tp.post_id
       WHERE tp.tutor_id = ? AND tp.approval_status = 'Pending'
       ORDER BY tp.start_date ASC`,
      [tutorId]
    );

    const posts = {};
    for (const row of rows) {
      if (!posts[row.post_id]) {
        posts[row.post_id] = {
          id: row.post_id,
          department: row.department,
          course_no: row.course_no,
          professor: row.professor,
          location: row.location,
          session_type: row.session_type,
          // Accessing the correct aliased fields
          date_range: `${formatDateLong(row.start_date_str)} - ${formatDateLong(row.end_date_str)}`,
          schedule: []
        };
      }
      if (row.weekday && row.start_time && row.end_time) {
        posts[row.post_id].schedule.push(
          `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
        );
      }
    }

    res.json(Object.values(posts));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

/* ============================================================
    Tutor: denied posts (admin denied) (FIXED SQL)
    ============================================================ */
router.get("/posts/denied", mockAuthenticateToken, async (req, res) => {
  // Use req.userId (from JWT/middleware), not req.params.tutorId
  const tutorId = req.userId;
  try {
    const [rows] = await pool.execute(
      `SELECT tp.post_id, tp.department, tp.course_no, tp.professor, tp.location, tp.session_type,
             -- ADDED ALIASES
             tp.start_date AS start_date_str, tp.end_date AS end_date_str,
             s.weekday, s.start_time, s.end_time
       FROM tutor_posts tp
       LEFT JOIN schedule s ON s.post_id = tp.post_id
       WHERE tp.tutor_id = ? AND tp.approval_status = 'Denied'
       ORDER BY tp.start_date ASC`,
      [tutorId]
    );

    const posts = {};
    for (const row of rows) {
      if (!posts[row.post_id]) {
        posts[row.post_id] = {
          id: row.post_id,
          department: row.department,
          course_no: row.course_no,
          professor: row.professor,
          location: row.location,
          session_type: row.session_type,
          // Accessing the correct aliased fields
          date_range: `${formatDateLong(row.start_date_str)} - ${formatDateLong(row.end_date_str)}`,
          schedule: []
        };
      }
      if (row.weekday && row.start_time && row.end_time) {
        posts[row.post_id].schedule.push(
          `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
        );
      }
    }

    res.json(Object.values(posts));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

/* ============================================================
    Tutor: accepted-but-unfilled posts (FIXED SQL)
    ============================================================ */
router.get("/posts/accepted-unfilled", mockAuthenticateToken, async (req, res) => {
  // Use req.userId (from JWT/middleware), not req.params.tutorId
  const tutorId = req.userId;
  try {
    const [rows] = await pool.execute(
      `SELECT tp.post_id, tp.department, tp.course_no, tp.professor, tp.location, tp.session_type,
             -- ADDED ALIASES
             tp.start_date AS start_date_str, tp.end_date AS end_date_str,
             s.weekday, s.start_time, s.end_time
       FROM tutor_posts tp
       LEFT JOIN schedule s ON s.post_id = tp.post_id
       WHERE tp.tutor_id = ?
         AND tp.approval_status = 'Approved'
         AND tp.status = 'Open'
         AND NOT EXISTS (
           SELECT 1 FROM post_requests pr2 WHERE pr2.post_id = tp.post_id AND pr2.status = 'Accepted'
         )
       ORDER BY tp.start_date ASC`,
      [tutorId]
    );

    const posts = {};
    for (const row of rows) {
      if (!posts[row.post_id]) {
        posts[row.post_id] = {
          id: row.post_id,
          department: row.department,
          course_no: row.course_no,
          professor: row.professor,
          location: row.location,
          session_type: row.session_type,
          // Accessing the correct aliased fields
          date_range: `${formatDateLong(row.start_date_str)} - ${formatDateLong(row.end_date_str)}`,
          schedule: []
        };
      }
      if (row.weekday && row.start_time && row.end_time) {
        posts[row.post_id].schedule.push(
          `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
        );
      }
    }

    res.json(Object.values(posts));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

/* ============================================================
    Student: pending requests (FIXED SQL)
    ============================================================ */
router.get("/requests/pending", mockAuthenticateToken, async (req, res) => {
  // Use req.userId (from JWT/middleware), not req.params.studentId
  const studentId = req.userId;
  try {
    const [rows] = await pool.execute(
      `SELECT 
          pr.request_id, pr.post_id, pr.status AS request_status, pr.created_at,
          tp.department, tp.course_no, tp.professor, tp.location, tp.session_type, 
          -- ADDED ALIASES
          tp.start_date AS start_date_str, tp.end_date AS end_date_str,
          tutor.user_id AS tutor_id, tutor.name AS tutor_name, tutor.profile_pic AS tutor_image,
          s.weekday, s.start_time, s.end_time
        FROM post_requests pr
        JOIN tutor_posts tp ON tp.post_id = pr.post_id
        JOIN users tutor ON tutor.user_id = tp.tutor_id
        LEFT JOIN schedule s ON s.post_id = tp.post_id
        WHERE pr.student_id = ? AND pr.status = 'Pending'
        ORDER BY tp.start_date ASC`,
      [studentId]
    );

    const requests = {};
    for (const row of rows) {
      if (!requests[row.request_id]) {
        requests[row.request_id] = {
          id: row.request_id,
          post_id: row.post_id,
          subject: `${row.department || ""} ${row.course_no || ""}`.trim(),
          professor: row.professor,
          location: row.location,
          session_type: row.session_type,
          tutor: {
            id: row.tutor_id,
            name: row.tutor_name,
            image: row.tutor_image || "/public/default.png"
          },
          // Accessing the correct aliased fields
          date_range: `${formatDateLong(row.start_date_str)} - ${formatDateLong(row.end_date_str)}`,
          schedule: [],
          created_at: formatDateLong(row.created_at)
        };
      }
      if (row.weekday && row.start_time && row.end_time) {
        requests[row.request_id].schedule.push(
          `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
        );
      }
    }

    res.json(Object.values(requests));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

/* ============================================================
    Student: denied requests (include tutor info) (FIXED SQL)
    ============================================================ */
router.get("/requests/denied", mockAuthenticateToken, async (req, res) => {
  // Use req.userId (from JWT/middleware), not req.params.studentId
  const studentId = req.userId;
  try {
    const [rows] = await pool.execute(
      `SELECT 
          pr.request_id, pr.post_id, pr.status AS request_status, pr.created_at,
          tp.department, tp.course_no, tp.professor, tp.location, tp.session_type, 
          -- ADDED ALIASES
          tp.start_date AS start_date_str, tp.end_date AS end_date_str,
          tutor.user_id AS tutor_id, tutor.name AS tutor_name, tutor.profile_pic AS tutor_image,
          s.weekday, s.start_time, s.end_time
        FROM post_requests pr
        JOIN tutor_posts tp ON tp.post_id = pr.post_id
        JOIN users tutor ON tutor.user_id = tp.tutor_id
        LEFT JOIN schedule s ON s.post_id = tp.post_id
        WHERE pr.student_id = ? AND pr.status = 'Denied'
        ORDER BY tp.start_date ASC`,
      [studentId]
    );

    const requests = {};
    for (const row of rows) {
      if (!requests[row.request_id]) {
        requests[row.request_id] = {
          id: row.request_id,
          post_id: row.post_id,
          subject: `${row.department || ""} ${row.course_no || ""}`.trim(),
          professor: row.professor,
          location: row.location,
          session_type: row.session_type,
          tutor: {
            id: row.tutor_id,
            name: row.tutor_name,
            image: row.tutor_image || "/public/default.png"
          },
          // Accessing the correct aliased fields
          date_range: `${formatDateLong(row.start_date_str)} - ${formatDateLong(row.end_date_str)}`,
          schedule: [],
          created_at: formatDateLong(row.created_at)
        };
      }
      if (row.weekday && row.start_time && row.end_time) {
        requests[row.request_id].schedule.push(
          `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
        );
      }
    }

    res.json(Object.values(requests));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;