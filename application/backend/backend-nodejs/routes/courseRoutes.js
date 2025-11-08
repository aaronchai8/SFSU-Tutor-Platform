const router = require("express").Router();
const pool = require("../db");

router.get("/courses", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT class_code, class_name
      FROM class_list
      ORDER BY class_code ASC
    `);
    res.json(rows.map(r => ({
        label: `${r.class_code} - ${r.class_name}`,
        value: r.class_code
     })));

  } catch {
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
