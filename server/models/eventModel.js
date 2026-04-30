const pool = require('../db/pool');

// ====================================
// GET all events (public feed)
// includes username + rsvp_count
// ====================================

const list = async () => {
  const query = `
    SELECT 
      e.*,
      u.username,
      COUNT(r.rsvp_id)::TEXT AS rsvp_count
    FROM events e
    JOIN users u ON e.user_id = u.user_id
    LEFT JOIN rsvps r ON e.event_id = r.event_id
    GROUP BY e.event_id, u.username
    ORDER BY e.date ASC;
  `;

  const result = await pool.query(query);
  return result.rows;
};

// ====================================
// GET events by user_id (public)
// ====================================

const listByUserId = async (user_id) => {
  const query = `
    SELECT 
      e.*,
      COUNT(r.rsvp_id)::TEXT AS rsvp_count
    FROM events e
    LEFT JOIN rsvps r ON e.event_id = r.event_id
    WHERE e.user_id = $1
    GROUP BY e.event_id
    ORDER BY e.date ASC;
  `;

  const result = await pool.query(query, [user_id]);
  return result.rows;
};

// ====================================
// CREATE event
// ====================================

const create = async (event) => {
  const {
    title,
    description,
    date,
    location,
    event_type,
    max_capacity,
    user_id,
  } = event;

  const query = `
    INSERT INTO events 
    (title, description, date, location, event_type, max_capacity, user_id)
    VALUES ($1,$2,$3,$4,$5,$6,$7)
    RETURNING *;
  `;

  const values = [
    title,
    description,
    date,
    location,
    event_type,
    max_capacity,
    user_id,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// ====================================
// find event (find event by id)
// ====================================

const find = async (event_id) => {
  const query = `
    SELECT 
      e.*,
      u.username,
      COUNT(r.rsvp_id)::TEXT AS rsvp_count
    FROM events e
    JOIN users u ON e.user_id = u.user_id
    LEFT JOIN rsvps r ON e.event_id = r.event_id
    WHERE e.event_id = $1
    GROUP BY e.event_id, u.username
  `;

  const result = await pool.query(query, [event_id]);
  return result.rows[0];
};

// ====================================
// Update event
// ====================================
const update = async (event_id, fields) => {
  const {
    title,
    description,
    date,
    location,
    event_type,
    max_capacity,
  } = fields;

  const query = `
    UPDATE events
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      date = COALESCE($3, date),
      location = COALESCE($4, location),
      event_type = COALESCE($5, event_type),
      max_capacity = COALESCE($6, max_capacity)
    WHERE event_id = $7
    RETURNING *;
  `;

  const { rows } = await pool.query(query, [
    title,
    description,
    date,
    location,
    event_type,
    max_capacity,
    event_id,
  ]);

  return rows[0] || null;
};

// ====================================
// DELETE event
// ====================================

const remove = async (event_id) => {
  const query = `
    DELETE FROM events
    WHERE event_id = $1
    RETURNING *;
  `;

  const result = await pool.query(query, [event_id]);
  return result.rows[0];
};

// ====================================
// Exports
// ====================================

module.exports = {
  list,
  listByUserId,
  create,
  find,
  update,
  remove
};