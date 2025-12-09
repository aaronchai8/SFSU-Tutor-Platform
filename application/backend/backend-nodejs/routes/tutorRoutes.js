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
const getTutorPosts = async (searchQuery = "", sessionType = "", weekdayFilter = "") => {
  let query = `
    SELECT 
      tp.post_id AS id,
      u.name AS tutor_name,
      u.email AS tutor_email,
      u.profile_pic AS image,
      CONCAT(tp.department, ' ', tp.course_no) AS subject,
      tp.professor,
      tp.location,
      tp.start_date,
      tp.end_date,
      tp.session_type,
      tp.description,
      s.weekday,
      s.start_time,
      s.end_time
    FROM tutor_posts tp
    JOIN users u ON tp.tutor_id = u.user_id
  `;

  let filterJoin = ''; 
  const params = [];
  
  
  // Use  JOIN (as s_filter) to restrict WHICH posts are selected, 
  // keep the main LEFT JOIN (as s) for retrieving the full schedule data.
  if (weekdayFilter) {
      filterJoin = `
          JOIN schedule s_filter ON tp.post_id = s_filter.post_id 
          AND s_filter.weekday = ?
      `;
      params.push(weekdayFilter);
  }

  query += filterJoin;
  query += ` LEFT JOIN schedule s ON tp.post_id = s.post_id`;
  query += ` WHERE tp.status = 'Open' AND tp.approval_status = 'Approved'`;

  // Search filter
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

  // Session type filter
  if (sessionType) {
    query += ` AND tp.session_type = ?`;
    params.push(sessionType);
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
        // The SQL SELECT alias is tutor_name, but we map it to 'name' for Vue.
        name: row.tutor_name, 
        email: row.tutor_email,
        image: row.image || "/public/default.png",
        subject: row.subject,
        professor: row.professor,
        location: row.location || "Zoom",
        session_type: row.session_type || "Zoom",
        notes: row.description,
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

  // Format schedule array to a string ⭐️
  return Object.values(postsMap).map(post => ({
    ...post,
    schedule: post.schedule.length > 0 ? post.schedule.join(', ') : post.date_range 
  }));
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
    const sessionType = (req.query.session_type || "").trim();
    const weekdayFilter = (req.query.weekday || "").trim();
    const posts = await getTutorPosts(q, sessionType, weekdayFilter);
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;