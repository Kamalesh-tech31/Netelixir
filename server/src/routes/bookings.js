/**
 * AssetFlow — Resource Booking Routes
 */
const express = require('express');
const { body, validationResult } = require('express-validator');
const { query } = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

const logActivity = async (userId, email, action, details, entityId, entityType, req) => {
  try {
    await query(
      `INSERT INTO activity_logs (user_id, user_email, action, details, entity_type, entity_id, ip_address)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [userId, email, action, details, entityType, entityId, req?.ip]
    );
  } catch (_) {}
};

// GET all bookings
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await query(
      `SELECT rb.*, u.first_name || ' ' || u.last_name AS user_name, u.email AS user_email
       FROM resource_bookings rb
       JOIN users u ON u.id = rb.user_id
       WHERE rb.deleted_at IS NULL
       ORDER BY rb.booking_date DESC, rb.start_time DESC`
    );
    return res.json(result.rows);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
});

// POST — create booking
router.post(
  '/',
  authenticate,
  [
    body('resourceId').notEmpty(),
    body('resourceName').notEmpty(),
    body('bookingDate').isISO8601(),
    body('startTime').matches(/^\d{2}:\d{2}$/),
    body('endTime').matches(/^\d{2}:\d{2}$/),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { resourceId, resourceName, bookingDate, startTime, endTime, purpose } = req.body;

    try {
      // Conflict check
      const conflict = await query(
        `SELECT id FROM resource_bookings
         WHERE resource_id = $1 AND booking_date = $2
           AND status IN ('CONFIRMED', 'PENDING')
           AND deleted_at IS NULL
           AND NOT (end_time <= $3 OR start_time >= $4)`,
        [resourceId, bookingDate, startTime, endTime]
      );
      if (conflict.rows.length > 0) {
        return res.status(409).json({ error: 'This resource is already booked for the selected time slot.' });
      }

      const result = await query(
        `INSERT INTO resource_bookings (resource_id, resource_name, user_id, booking_date, start_time, end_time, purpose)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [resourceId, resourceName, req.user.id, bookingDate, startTime, endTime, purpose || null]
      );

      await query(
        `INSERT INTO notifications (user_id, title, message, type, related_id, related_table)
         VALUES ($1, 'Booking Requested', $2, 'BOOKING', $3, 'resource_bookings')`,
        [req.user.id, `Your booking for ${resourceName} is pending approval.`, result.rows[0].id]
      );
      await logActivity(req.user.id, req.user.email, 'BOOKING_CREATED', `Created booking for ${resourceName}`, result.rows[0].id, 'booking', req);
      return res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error('[POST /bookings]', err.message);
      return res.status(500).json({ error: 'Failed to create booking.' });
    }
  }
);

// PATCH /:id/status — confirm or cancel
router.patch('/:id/status', authenticate, async (req, res) => {
  const { status } = req.body;
  if (!['CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  try {
    const result = await query(
      `UPDATE resource_bookings SET status = $1, updated_at = NOW()
       WHERE id = $2 AND deleted_at IS NULL RETURNING *`,
      [status, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Booking not found.' });

    const booking = result.rows[0];
    const message = status === 'CONFIRMED'
      ? `Your booking for ${booking.resource_name} has been approved.`
      : status === 'CANCELLED'
        ? `Your booking for ${booking.resource_name} has been cancelled.`
        : `Your booking for ${booking.resource_name} has been completed.`;

    await query(
      `INSERT INTO notifications (user_id, title, message, type, related_id, related_table)
       VALUES ($1, 'Booking Update', $2, 'BOOKING', $3, 'resource_bookings')`,
      [booking.user_id, message, booking.id]
    );
    await logActivity(req.user.id, req.user.email, 'BOOKING_STATUS_UPDATED', `${status} booking ${booking.resource_name}`, booking.id, 'booking', req);
    return res.json(booking);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update booking.' });
  }
});

// DELETE /:id — soft delete
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await query(
      `UPDATE resource_bookings SET deleted_at = NOW() WHERE id = $1`,
      [req.params.id]
    );
    return res.json({ message: 'Booking deleted.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete booking.' });
  }
});

module.exports = router;
