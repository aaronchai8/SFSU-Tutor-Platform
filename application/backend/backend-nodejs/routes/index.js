const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');

const router = express.Router();

router.use('/', authRoutes);         // /api/register, /api/login
router.use('/users', userRoutes);    // /api/users, /api/users/me

module.exports = router;
