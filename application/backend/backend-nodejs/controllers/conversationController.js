const db = require('../config/db');

exports.getConversations = (req, res) => {
    const userId = req.user.user_id || req.user.id;

    const sql = `
        SELECT 
            pr.request_id,
            pr.status,
            pr.created_at,

            tutor.user_id AS tutor_id,
            tutor.name    AS tutor_name,
            tutor.profile_pic AS tutor_pic,

            student.user_id AS student_id,
            student.name    AS student_name,
            student.profile_pic AS student_pic

        FROM post_requests pr
        JOIN posts p ON pr.post_id = p.post_id
        JOIN users tutor ON p.user_id = tutor.user_id       -- tutor
        JOIN users student ON pr.student_id = student.user_id -- student

        WHERE pr.status = 'Accepted'
          AND (tutor.user_id = ? OR student.user_id = ?)

        ORDER BY pr.created_at DESC;
    `;

    db.query(sql, [userId, userId], (err, rows) => {
        if (err) {
            console.error('Conversation error:', err);
            return res.status(500).json({ message: 'Database error.' });
        }

        res.json(rows);
    });
};
