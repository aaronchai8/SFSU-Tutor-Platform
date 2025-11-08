// routes/tutorRoutes.js
const router = require("express").Router();
const pool = require("../db");

router.get("/tutors", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        post_id AS id,
        subject_expertise AS subject,
        availability AS schedule,
        professors_taken AS professor
      FROM tutor_post
      WHERE post_status = 'Accepted'
      ORDER BY post_id ASC
    `);
    res.json(rows);
  } catch {
    res.status(500).json({ error: "DB error" });
  }
});

router.get("/tutors/search", async (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.json([]);

  try {
    const like = `%${q.toLowerCase()}%`;
    const [rows] = await pool.execute(`
      SELECT 
        post_id AS id,
        subject_expertise AS subject,
        availability AS schedule,
        professors_taken AS professor
      FROM tutor_post
      WHERE post_status = 'Accepted'
        AND (LOWER(subject_expertise) LIKE ? OR LOWER(professors_taken) LIKE ?)
      LIMIT 50
    `, [like, like]);

    res.json(rows);
  } catch {
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
