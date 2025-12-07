const router = require("express").Router();
const pool = require("../db");

// Helper to format time to 12-hour
const formatTime12 = (timeStr) => {
  const [hourStr, min] = timeStr.split(':');
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${min} ${ampm}`;
};

// Aggregate tutor posts
const getTutorPosts = async (searchQuery = "", tutorName = "", subject = "", sessionType = "", weekdayFilter = "") => {
  let query = `
    SELECT 
      tp.post_id AS id,
      u.name AS tutor_name,
      u.profile_pic AS image,
      CONCAT(tp.department, ' ', tp.course_no) AS subject,
      tp.professor,
      tp.location,
      tp.start_date,
      tp.end_date,
      tp.session_type,
      s.weekday,
      s.start_time,
      s.end_time
    FROM tutor_posts tp
    JOIN users u ON tp.tutor_id = u.user_id
    LEFT JOIN schedule s ON tp.post_id = s.post_id
    WHERE tp.status = 'Open' AND tp.approval_status = 'Approved'
  `;

  const params = [];

  // Legacy search filter (for backward compatibility)
  if (searchQuery) {
    const like = `%${searchQuery.toLowerCase()}%`;
    query += `
      AND (
        LOWER(u.name) LIKE ? OR
        LOWER(tp.department) LIKE ? OR
        LOWER(tp.course_no) LIKE ? OR
        LOWER(tp.professor) LIKE ?
      )
    `;
    params.push(like, like, like, like);
  }

  // Tutor name filter
  if (tutorName) {
    const like = `%${tutorName.toLowerCase()}%`;
    query += ` AND LOWER(u.name) LIKE ?`;
    params.push(like);
  }

  // Subject filter (searches in department and course_no)
  if (subject) {
    const like = `%${subject.toLowerCase()}%`;
    query += ` AND (
      LOWER(tp.department) LIKE ? OR
      LOWER(tp.course_no) LIKE ? OR
      LOWER(CONCAT(tp.department, ' ', tp.course_no)) LIKE ?
    )`;
    params.push(like, like, like);
  }

  // Session type filter
  if (sessionType) {
    query += ` AND tp.session_type = ?`;
    params.push(sessionType);
  }

  // Weekday filter
  if (weekdayFilter) {
    query += ` AND s.weekday = ?`;
    params.push(weekdayFilter);
  }

  query += ` ORDER BY u.name ASC`;

  const [rows] = await pool.execute(query, params);

  // Aggregate schedules by post_id
  const postsMap = {};
  rows.forEach(row => {
    if (!postsMap[row.id]) {
      const startDate = row.start_date ? row.start_date.toISOString().slice(0,10) : "TBD";
      const endDate = row.end_date ? row.end_date.toISOString().slice(0,10) : "TBD";

      postsMap[row.id] = {
        id: row.id,
        tutor_name: row.tutor_name,
        image: row.image || "/public/default.png",
        subject: row.subject,
        professor: row.professor,
        location: row.location || "TBD",
        session_type: row.session_type || "TBD",
        schedule: [],
        date_range: `${startDate} – ${endDate}`
      };
    }

    if (row.weekday && row.start_time && row.end_time) {
      postsMap[row.id].schedule.push(
        `${row.weekday} ${formatTime12(row.start_time)}–${formatTime12(row.end_time)}`
      );
    }
  });

  return Object.values(postsMap);
};

// Routes
router.get("/tutors", async (req, res) => {
  try {
    const posts = await getTutorPosts();
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

router.get("/tutors/search", async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    const tutorName = (req.query.tutor_name || "").trim();
    const subject = (req.query.subject || "").trim();
    const sessionType = (req.query.session_type || "").trim();
    const weekdayFilter = (req.query.weekday || "").trim();
    const posts = await getTutorPosts(q, tutorName, subject, sessionType, weekdayFilter);
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
