// controllers/tutorController.js
const pool = require('../config/database');

// GET /api/tutors
exports.getTutors = async (req, res) => {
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
};


// GET /api/courses
exports.getCourses = async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT class_code
      FROM class_list
      ORDER BY class_code ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).json({ error: 'DB error' });
  }
};

// GET /api/professors
exports.getProfessors = async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT professor_name
      FROM professor_list
      ORDER BY professor_name ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching professors:', err);
    res.status(500).json({ error: 'DB error' });
  }
};

// Search tutors by name, subject, or professor taken
exports.searchTutors = async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json([]);

  try {
    const searchTerm = `%${q.toLowerCase()}%`;

    const [rows] = await pool.execute(`
      SELECT professor_name
      FROM professor_list
      WHERE LOWER(professor_name) LIKE ?
      ORDER BY professor_name ASC
      LIMIT 20
    `, [searchTerm]);

    // Return array of just names
    res.json(rows.map(r => r.professor_name));

  } catch (err) {
    console.error('Search professors error:', err);
    res.status(500).json({ error: 'DB error' });
  }
};
