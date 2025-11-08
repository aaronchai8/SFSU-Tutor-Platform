// routes/professorRoutes.js
const router = require("express").Router();
const pool = require("../db");

router.get("/professors", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT professor_name
      FROM professor_list
      ORDER BY professor_name ASC
    `);
    res.json(rows.map(r => r.professor_name));
  } catch {
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
