const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const tutorRoutes = require('./tutorRoutes');

router.use('/', authRoutes);         // /api/register, /api/login
router.use('/users', userRoutes);    // /api/users, /api/users/me
router.use('/api', tutorRoutes); 
module.exports = router;
