const router = require("express").Router();
const pool = require("../db");

router.get("/tutors", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        p.post_id AS id,
        r.name    AS name,
        p.subject_expertise AS subject,
        p.availability      AS schedule,
        p.professors_taken  AS professor
      FROM Tutor_Post p
      JOIN Tutor_Profile tp 
        ON p.tutor_id = tp.tutor_id
      JOIN Registration_Record r 
        ON tp.tutor_id = r.user_id
      WHERE p.post_status = 'Accepted'
      ORDER BY r.name ASC
    `);

    res.json(rows);
  } catch (err) {
    console.error("Error in /tutors:", err);
    res.status(500).json({ error: "DB error" });
  }
});

router.get("/tutors/search", async (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.json([]);

  try {
    const like = `%${q.toLowerCase()}%`;

    const [rows] = await pool.execute(
      `
      SELECT 
        p.post_id AS id,
        r.name    AS name,
        p.subject_expertise AS subject,
        p.availability      AS schedule,
        p.professors_taken  AS professor
      FROM Tutor_Post p
      JOIN Tutor_Profile tp 
        ON p.tutor_id = tp.tutor_id
      JOIN Registration_Record r 
        ON tp.tutor_id = r.user_id
      WHERE p.post_status = 'Accepted'
        AND (
          LOWER(p.subject_expertise) LIKE ?
          OR LOWER(p.professors_taken) LIKE ?
        )
      ORDER BY r.name ASC
      LIMIT 50
      `,
      [like, like]
    );

    res.json(rows);
  } catch (err) {
    console.error("Error in /tutors/search:", err);
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
