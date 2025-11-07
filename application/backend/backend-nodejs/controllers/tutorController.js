// controllers/tutorController.js
const pool = require('../config/database');

// GET /api/tutors
exports.getTutors = async (req, res) => {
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
    console.error('Error fetching tutors:', err);
    res.status(500).json({ error: 'DB error' });
  }
};

// GET /api/courses
exports.getCourses = async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT course_id, name
      FROM Course
      ORDER BY name ASC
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
      SELECT professor_id, name
      FROM Professor
      ORDER BY name ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching professors:', err);
    res.status(500).json({ error: 'DB error' });
  }
};

// Search tutors by name, subject, or professor taken
exports.searchTutors = async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim() === '') {
    return res.json([]); // return empty if no input
  }

  try {
    const searchQuery = `%${q}%`;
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
        AND (
          r.name LIKE ?
          OR p.subject_expertise LIKE ?
          OR p.professors_taken LIKE ?
        )
      ORDER BY r.name ASC
    `, [searchQuery, searchQuery, searchQuery]);

    res.json(rows);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'DB error during search' });
  }
};
