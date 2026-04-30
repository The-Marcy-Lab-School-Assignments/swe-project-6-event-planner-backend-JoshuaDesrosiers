// ====================================
// Imports
// ====================================

const pool = require('../db/pool');

// ====================================
// Create RSVP (idempotent)
// ====================================

const create = async (user_id, event_id) => {
  const query = `
    INSERT INTO rsvps (user_id, event_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, event_id) DO NOTHING
    RETURNING *;
  `;

  const { rows } = await pool.query(query, [user_id, event_id]);

  // If duplicate → no row returned → null
  return rows[0] || null;
};

// ====================================
// Delete RSVP
// ====================================

const remove = async (user_id, event_id) => {
  const query = `
    DELETE FROM rsvps
    WHERE user_id = $1 AND event_id = $2
    RETURNING *;
  `;

  const { rows } = await pool.query(query, [user_id, event_id]);

  return rows[0] || null;
};

// ====================================
// Get Events a User RSVPed To
// ====================================

const getEventsByUserId = async (user_id) => {
  const query = `
    SELECT 
      e.event_id,
      e.title,
      e.description,
      e.date,
      e.location,
      e.event_type,
      e.max_capacity,
      e.user_id,
      u.username,
      COUNT(r2.rsvp_id)::text AS rsvp_count
    FROM rsvps r
    JOIN events e ON r.event_id = e.event_id
    JOIN users u ON e.user_id = u.user_id
    LEFT JOIN rsvps r2 ON e.event_id = r2.event_id
    WHERE r.user_id = $1
    GROUP BY e.event_id, u.username
    ORDER BY e.date ASC;
  `;

  const { rows } = await pool.query(query, [user_id]);

  return rows;
};

// ====================================
// Exports
// ====================================

module.exports = {
  create,
  delete: remove, // match controller naming
  getEventsByUserId,
};