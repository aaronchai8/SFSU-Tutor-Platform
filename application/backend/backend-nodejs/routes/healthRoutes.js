const express = require('express');

module.exports = (pool) => {
  const r = express.Router();

  r.get('/health/db', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT 1 AS ok');
      res.json({ ok: rows[0]?.ok === 1 });
    } catch (e) {
      console.error(e);
      res.status(500).json({ ok: false });
    }
  });

  return r;
};
