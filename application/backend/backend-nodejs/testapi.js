// testapi.js
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

// ------ DB CONFIG ------
const DB_NAME = process.env.DB_NAME || 'Team03';
const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'Team03-dbUser',
  password: process.env.DB_PASSWORD || 'Soft648$eng',
  port: Number(process.env.DB_PORT || process.env.DB_port || 3306),
  database: DB_NAME,
};

// change if your table name is different:
const TABLE = 'tutor_posts';

// Explicit column list (no SELECT *):
const COLS = [
  'post_id',
  'tutor_id',
  'subject_expertise',
  'availability',
  'professors_taken',
  'notes',
  'post_status',
  'admin_review_reason',
  'created_at',
  'updated_at',
].join(', ');

let pool;

// ------ ROUTES ------

// health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'tutor-posts-test-api' });
});

// default list (paged)
app.get('/api/tutor-posts', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize || '12', 10), 1), 100);
    const offset = (page - 1) * pageSize;

    const [items] = await pool.query(
      `SELECT ${COLS}
       FROM ${TABLE}
       WHERE post_status IS NULL OR post_status = 'Accepted'
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [pageSize, offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM ${TABLE}
       WHERE post_status IS NULL OR post_status = 'Accepted'`
    );

    res.json({
      page,
      pageSize,
      total,
      items,
    });
  } catch (err) {
    console.error('List error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// search (case-insensitive over professors_taken, subject_expertise, notes)
app.get('/api/tutor-posts/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize || '12', 10), 1), 100);
    const offset = (page - 1) * pageSize;

    // If search is empty, return empty results so the UI can show "Not found".
    if (!q) {
      return res.json({ page, pageSize, total: 0, items: [] });
    }

    const like = `%${q.toLowerCase()}%`;

    const [items] = await pool.query(
      `SELECT ${COLS}
       FROM ${TABLE}
       WHERE (post_status IS NULL OR post_status = 'Accepted')
         AND (
           LOWER(professors_taken) LIKE ?
           OR LOWER(subject_expertise) LIKE ?
           OR LOWER(notes) LIKE ?
         )
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [like, like, like, pageSize, offset]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total
       FROM ${TABLE}
       WHERE (post_status IS NULL OR post_status = 'Accepted')
         AND (
           LOWER(professors_taken) LIKE ?
           OR LOWER(subject_expertise) LIKE ?
           OR LOWER(notes) LIKE ?
         )`,
      [like, like, like]
    );

    res.json({
      page,
      pageSize,
      total,
      items,
    });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// optional: provide distinct strings for dropdowns (not split by commas)
app.get('/api/tutor-posts/distinct', async (req, res) => {
  try {
    const [profRows] = await pool.query(
      `SELECT DISTINCT professors_taken FROM ${TABLE}
       WHERE professors_taken IS NOT NULL AND professors_taken <> ''`
    );
    const [subjRows] = await pool.query(
      `SELECT DISTINCT subject_expertise FROM ${TABLE}
       WHERE subject_expertise IS NOT NULL AND subject_expertise <> ''`
    );
    res.json({
      professors_taken: profRows.map(r => r.professors_taken),
      subject_expertise: subjRows.map(r => r.subject_expertise),
    });
  } catch (err) {
    console.error('Distinct error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ------ STARTUP ------
async function main() {
  pool = await mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  const port = Number(process.env.PORT || 8001);
  const server = app.listen(port, () => {
    console.log(`Node.js server running on http://localhost:${port}`);
    console.log(`Health check: http://localhost:${port}/api/health`);
  });

  process.on('SIGINT', async () => {
    console.log('Shutting down…');
    try { await pool.end(); } catch {}
    server.close(() => process.exit(0));
  });
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
