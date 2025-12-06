const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const messageController = require('../controllers/messageController');

router.use(verifyToken);

router.post('/', messageController.sendMessage);
router.get('/request/:requestId', messageController.getMessagesByRequest);

module.exports = router;
