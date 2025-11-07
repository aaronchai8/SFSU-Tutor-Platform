// routes/tutorRoutes.js
const express = require('express');
const router = express.Router();
const {
  getTutors,
  searchTutors,
  getCourses,
  getProfessors
} = require('../controllers/tutorController');

// Public endpoints (no auth middleware)
router.get('/tutors', getTutors);
router.get('/tutors/search', searchTutors); 
router.get('/courses', getCourses);
router.get('/professors', getProfessors);

module.exports = router;
