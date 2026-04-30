// ====================================
// Imports
// ====================================

const rsvpModel = require('../models/rsvpModel');

// ====================================
// Add RSVP (Auth Required)
// ====================================

const addRSVP = async (req, res, next) => {
  try {
    const { event_id } = req.params;
    const user_id = req.session.user_id;

    // 401 — not logged in
    if (!user_id) {
      return res.status(401).send({ message: 'Unauthorized' });
    }

    const rsvp = await rsvpModel.create(user_id, event_id);

    // If already RSVPed → return null (still 201)
    res.status(201).send(rsvp || null);
  } catch (err) {
    next(err);
  }
};

// ====================================
// Remove RSVP (Auth Required)
// ====================================

const removeRSVP = async (req, res, next) => {
  try {
    const { event_id } = req.params;
    const user_id = req.session.user_id;

    // 401 — not logged in
    if (!user_id) {
      return res.status(401).send({ message: 'Unauthorized' });
    }

    const deleted = await rsvpModel.delete(user_id, event_id);

    // If no RSVP existed → return null
    res.status(200).send(deleted || null);
  } catch (err) {
    next(err);
  }
};

// ====================================
// List RSVPs for a User (Public)
// ====================================

const listUserRSVPs = async (req, res, next) => {
  try {
    const { user_id } = req.params;

    // IMPORTANT: should return FULL EVENT OBJECTS
    const events = await rsvpModel.getEventsByUserId(user_id);

    res.status(200).send(events);
  } catch (err) {
    next(err);
  }
};

// ====================================
// Exports
// ====================================

module.exports = {
  addRSVP,
  removeRSVP,
  listUserRSVPs,
};