const router = require("express").Router();
const pool = require("../db");

router.get("/professors", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT name
      FROM Professor
      ORDER BY name ASC
    `);
    // map to array of names
    res.json(rows.map(r => r.name));
  } catch (err) {
    console.error(err);  // log the actual error for debugging
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
