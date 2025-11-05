const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8001;

app.use(cors());
app.use(express.json());

// MySQL connection
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '12345678',
  database: process.env.DB_NAME || 'CSC648_Project',
  waitForConnections: true,
  connectionLimit: 5
});

// Test endpoint
app.get('/api/hello', (req, res) => res.json({ message: 'Hello from backend!' }));

// Get all tutors
app.get('/api/tutors', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        p.post_id AS id,
        r.name AS name,
        p.subject_expertise AS subject,
        p.availability AS schedule,
        p.professors_taken AS professor
      FROM Tutor_Post p
      JOIN Tutor_Profile tp ON p.tutor_id = tp.tutor_id
      JOIN Registration_Record r ON tp.tutor_id = r.user_id
      WHERE p.post_status = 'Accepted'
      ORDER BY r.name ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// Get all courses
app.get('/api/courses', async (req, res) => {
  try {
    const [rows] = await pool.execute(`SELECT course_id, name FROM Course ORDER BY name`);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// Get all professors
app.get('/api/professors', async (req, res) => {
  try {
    const [rows] = await pool.execute(`SELECT professor_id, name FROM Professor ORDER BY name`);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
