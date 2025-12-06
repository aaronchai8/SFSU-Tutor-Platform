const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const conversationController = require('../controllers/conversationController');

router.use(verifyToken);
router.get('/', conversationController.getConversations);

module.exports = router;
