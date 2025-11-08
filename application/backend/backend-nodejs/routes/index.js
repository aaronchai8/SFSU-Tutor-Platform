// routes/index.js
const express = require('express');

const authRoutes = require('./authRoutes');       
const userRoutes = require('./userRoutes');
const tutorRoutes = require('./tutorRoutes');     
const createHealthRoutes = require('./healthRoutes'); 

module.exports = (pool) => {
  const router = express.Router();

  
  router.use('/', createHealthRoutes(pool));

  router.use('/', authRoutes);          
  router.use('/users', userRoutes);     
  router.use('/', tutorRoutes);         
  return router;
};
