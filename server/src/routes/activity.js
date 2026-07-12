/**
 * AssetFlow — Activity Log Routes
 */
const express = require('express');
const { query } = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET activity logs — ADMIN sees everything, users see their own activity
router.get('/', authenticate, async (req, res) => {
  try {
    const limit  = parseInt(req.query.limit  || '100');
    const offset = parseInt(req.query.offset || '0');

    const result = await query(
      req.user.role === 'ADMIN'
        ? `SELECT al.*, u.first_name || ' ' || u.last_name AS user_display_name
           FROM activity_logs al
           LEFT JOIN users u ON u.id = al.user_id
           ORDER BY al.created_at DESC
           LIMIT $1 OFFSET $2`
        : `SELECT al.*, u.first_name || ' ' || u.last_name AS user_display_name
           FROM activity_logs al
           LEFT JOIN users u ON u.id = al.user_id
           WHERE al.user_id = $1
           ORDER BY al.created_at DESC
           LIMIT $2 OFFSET $3`,
      req.user.role === 'ADMIN' ? [limit, offset] : [req.user.id, limit, offset]
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch activity logs.' });
  }
});

module.exports = router;
