
const router = require("express").Router();
const pool = require("../db");

router.get("/health", (req, res) => {
  res.json({ status: "OK", msg: "Node running", time: new Date().toISOString() });
});

router.get("/health/db", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS ok");
    res.json({ ok: rows[0]?.ok === 1 });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.code || "DB_ERROR" });
  }
});

module.exports = router;
