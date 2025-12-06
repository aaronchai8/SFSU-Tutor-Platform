const db = require('../config/db');

exports.sendMessage = (req, res) => {
    const senderId = req.user.user_id || req.user.id;
    const { recipient_id, request_id, content } = req.body;

    if (!recipient_id || !request_id || !content) {
        return res.status(400).json({
            message: 'recipient_id, request_id, and content are required.'
        });
    }

    const sql = `
        INSERT INTO messages (sender_id, recipient_id, request_id, content)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [senderId, recipient_id, request_id, content], (err, result) => {
        if (err) {
            console.error('Send message error:', err);
            return res.status(500).json({ message: 'Database error.' });
        }

        res.status(201).json({
            message: 'Message sent.',
            message_id: result.insertId
        });
    });
};




// GET all messages for a specific request_id
exports.getMessagesByRequest = (req, res) => {
    const userId = req.user.user_id || req.user.id;
    const requestId = req.params.requestId;

    const sql = `
        SELECT 
            m.message_id,
            m.sender_id,
            m.recipient_id,
            m.request_id,
            m.content,
            m.timestamp,

            s.name AS sender_name,
            s.profile_pic AS sender_pic,
            r.name AS recipient_name,
            r.profile_pic AS recipient_pic

        FROM messages m
        JOIN users s ON m.sender_id = s.user_id
        JOIN users r ON m.recipient_id = r.user_id

        WHERE m.request_id = ?
          AND (m.sender_id = ? OR m.recipient_id = ?)

        ORDER BY m.timestamp ASC;
    `;

    db.query(sql, [requestId, userId, userId], (err, rows) => {
        if (err) {
            console.error('Message fetch error:', err);
            return res.status(500).json({ message: 'Database error.' });
        }

        res.json(rows);
    });
};
