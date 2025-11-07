const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { listUsers, me } = require('../controllers/userController');

const router = express.Router();
router.get('/', authenticateToken, listUsers);
router.get('/me', authenticateToken, me);

module.exports = router;
