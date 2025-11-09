const router = require("express").Router();
const pool = require("../db");

router.get("/courses", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT course_id, name
      FROM Course
      ORDER BY name ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;

