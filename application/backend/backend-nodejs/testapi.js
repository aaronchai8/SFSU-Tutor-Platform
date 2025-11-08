
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'Team03';


const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'Team03-dbUser',
  password: process.env.DB_PASSWORD || 'Soft648$eng',
  port: process.env.DB_port || 3306,
  database: DB_NAME,
};

async function main() {

  const pool = mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  const app = express();
  const PORT = process.env.PORT || 8001;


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

  
  // GET /api/courses
app.get('/api/courses', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT class_id, class_code, class_name
      FROM class_list
      ORDER BY class_code ASC
    `);

    // Return objects with both id and label
    const courses = rows.map(r => ({
      id: r.class_id,
      code: r.class_code,
      name: r.class_name,
      label: `${r.class_code} — ${r.class_name}`,
    }));

    res.json(courses);
  } catch (err) {
    console.error('Error fetching courses:', err.message);
    res.status(500).json({ error: 'DB error' });
  }
});


  app.get('/api/professors', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT professor_id, professor_name
      FROM professor_list
      ORDER BY professor_name ASC
    `);

    // Return clean objects for frontend dropdown + search
    const professors = rows.map(p => ({
      id: p.professor_id,
      name: p.professor_name,
    }));

    res.json(professors);
  } catch (err) {
    console.error('Error fetching professors:', err);
    res.status(500).json({ error: 'DB error' });
  }
});


  router.get('/tutors/search', async (req, res) => {
  const q = req.query.q || '';

  if (!q.trim()) {
    try {
      const [rows] = await pool.query("SELECT * FROM tutor_post ORDER BY id DESC");
      return res.json({
        results: rows,
        emptySearch: true
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed to load posts" });
    }
  }

  const sql = `
    SELECT *
    FROM tutor_post
    WHERE LOWER(professors_taken) LIKE CONCAT('%', LOWER(?), '%')
    ORDER BY id DESC;
  `;

  try {
    const [rows] = await pool.query(sql, [q]);

    if (rows.length === 0) {
      return res.json({
        results: [],
        notFound: true
      });
    }

    res.json({
      results: rows,
      notFound: false
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Search failed" });
  }
});


  
  app.get('/api/tutors', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
          SELECT 
            post_id AS id,
            tutor_id,
            subject_expertise AS subject,
            availability AS schedule,
            professors_taken AS professors,
            notes,
            post_status,
            created_at
          FROM tutor_post
          WHERE post_status = 'Accepted'
          ORDER BY created_at DESC
        `);
    
        res.json(rows);
      } catch (err) {
        console.error('Error fetching tutors:', err);
        res.status(500).json({ error: 'DB error' });
      }
  });

  

  const server = app.listen(PORT, () => {
    console.log(`Test API on http://localhost:${PORT}`);
    console.log(`Health:        http://localhost:${PORT}/api/health`);
    console.log(`DB Health:     http://localhost:${PORT}/api/health/db`);
    console.log(`Courses:       http://localhost:${PORT}/api/courses`);
    console.log(`Tutor search:   http://localhost:${PORT}/api/tutors/search?q=ali`);
    console.log(`Tutors:        http://localhost:${PORT}/api/tutors`);
   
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
