// test-api.js
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'Team03';

// *** Use the SAME config you used in init-db.js ***
const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'Team03-dbUser',
  password: process.env.DB_PASSWORD || 'Soft648$eng',
  port: process.env.DB_port || 3306,
  database: DB_NAME,
};

async function main() {
  // one shared pool
  const pool = mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  const app = express();
  const PORT = process.env.PORT || 8001;

  // --- Health checks ---
  app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', msg: 'Node running', t: new Date().toISOString() });
  });

  app.get('/api/health/db', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT 1 AS ok');
      res.json({ ok: rows[0]?.ok === 1 });
    } catch (e) {
      console.error('DB health error:', e.message);
      res.status(500).json({ ok: false, error: e.code || 'DB_ERROR' });
    }
  });

  
  app.get('/api/courses', async (req, res) => {
    try {
      // If your table/column names differ, adjust here:
      // Example options:
      //   SELECT class_code FROM Course ORDER BY class_code ASC
      //   SELECT course_id, name FROM Course ORDER BY name ASC
      const [rows] = await pool.execute(`
        SELECT class_code
        FROM class_list
        ORDER BY class_code ASC
      `);
      res.json(rows.map(r => r.class_code));
    } catch (err) {
      console.error('Error fetching courses:', err.message);
      res.status(500).json({ error: 'DB error' });
    }
  });

  // --- Professors search (case-insensitive substring, e.g., 'john' -> 'Alice Johnson') ---
  // GET /api/professors/search?q=jo
  app.get('/api/professors/search', async (req, res) => {
    const q = (req.query.q || '').trim();
    if (!q) return res.json([]);
    try {
      // Most MySQL setups already use a *_ci collation; to force case-insensitive:
      // Use LOWER() on both sides or append a CI collation explicitly.
      const like = `%${q.toLowerCase()}%`;
      const [rows] = await pool.execute(`
        SELECT professor_name
        FROM professor_list
        WHERE LOWER(professor_name) LIKE ?
        ORDER BY professor_name ASC
        LIMIT 20
      `, [like]);
      res.json(rows.map(r => r.professor_name));
    } catch (err) {
      console.error('Search professors error:', err.message);
      res.status(500).json({ error: 'DB error' });
    }
  });

  // --- Tutors list using ONLY Tutor_Post (as you requested) ---
  // GET /api/tutors
  app.get('/api/tutors', async (req, res) => {
    try {
      // Adjust column names to exactly match your Tutor_Post schema
      // (examples below based on your earlier message)
      const [rows] = await pool.execute(`
        SELECT 
          post_id        AS id,
          subject_expertise AS subject,
          availability   AS schedule,
          professors_taken AS professor
        FROM tutor_post
        WHERE post_status = 'Accepted'
        ORDER BY post_id ASC
      `);
      res.json(rows);
    } catch (err) {
      console.error('Error fetching tutors:', err.message);
      res.status(500).json({ error: 'DB error' });
    }
  });

  // --- Tutors search against Tutor_Post only (subject/professors) ---
  // GET /api/tutors/search?q=math
  app.get('/api/tutors/search', async (req, res) => {
    const q = (req.query.q || '').trim();
    if (!q) return res.json([]);
    try {
      const like = `%${q.toLowerCase()}%`;
      const [rows] = await pool.execute(`
        SELECT 
          post_id        AS id,
          subject_expertise AS subject,
          availability   AS schedule,
          professors_taken AS professor
        FROM tutor_post
        WHERE post_status = 'Accepted'
          AND (
            LOWER(subject_expertise) LIKE ?
            OR LOWER(professors_taken) LIKE ?
          )
        ORDER BY post_id ASC
        LIMIT 50
      `, [like, like]);
      res.json(rows);
    } catch (err) {
      console.error('Search tutors error:', err.message);
      res.status(500).json({ error: 'DB error' });
    }
  });

  // start
  const server = app.listen(PORT, () => {
    console.log(`Test API on http://localhost:${PORT}`);
    console.log(`Health:        http://localhost:${PORT}/api/health`);
    console.log(`DB Health:     http://localhost:${PORT}/api/health/db`);
    console.log(`Courses:       http://localhost:${PORT}/api/courses`);
    console.log(`Prof search:   http://localhost:${PORT}/api/professors/search?q=ali`);
    console.log(`Tutors:        http://localhost:${PORT}/api/tutors`);
    console.log(`Tutors search: http://localhost:${PORT}/api/tutors/search?q=math`);
  });

  // graceful shutdown
  process.on('SIGINT', async () => {
    console.log('Shutting down…');
    await pool.end().catch(() => {});
    server.close(() => process.exit(0));
  });
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
