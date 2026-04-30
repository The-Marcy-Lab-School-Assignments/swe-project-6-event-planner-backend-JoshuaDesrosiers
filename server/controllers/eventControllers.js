// ====================================
// Imports
// ====================================

const eventModel = require('../models/eventModel');

// Valid event types from spec
const VALID_TYPES = [
  'conference',
  'workshop',
  'social',
  'networking',
  'concert',
  'sports',
  'fundraiser',
  'other',
];

// ====================================
// List All Events (Public)
// ====================================

const listEvents = async (req, res, next) => {
  try {
    const events = await eventModel.list();
    res.status(200).send(events);
  } catch (err) {
    next(err);
  }
};

// ====================================
// Get Single Event (Auth Required)
// ====================================

const getEvent = async (req, res, next) => {
  try {
    const { event_id } = req.params;

    const event = await eventModel.getById(event_id);

    if (!event) {
      return res.status(404).send({ message: 'Event not found' });
    }

    res.status(200).send(event);
  } catch (err) {
    next(err);
  }
};

// ====================================
// Create Event (Auth Required)
// ====================================

const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      date,
      location,
      event_type,
      max_capacity,
    } = req.body;

    // 400 — missing required fields
    if (!title || !date || !location || !event_type || !max_capacity) {
      return res.status(400).send({ message: 'Missing required fields' });
    }

    // 400 — invalid event type
    if (!VALID_TYPES.includes(event_type)) {
      return res.status(400).send({ message: 'Invalid event_type' });
    }

    const newEvent = await eventModel.create({
      title,
      description,
      date,
      location,
      event_type,
      max_capacity,
      user_id: req.session.user_id,
    });

    res.status(201).send(newEvent);
  } catch (err) {
    next(err);
  }
};

// ====================================
// Update Event (Auth Required, Owner Only)
// ====================================

const updateEvent = async (req, res, next) => {
  try {
    const event_id = Number(req.params.event_id);

    // First fetch the event to check ownership
    const existing = await eventModel.find(event_id);

    // 404 — event not found
    if (!existing) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // 403 — not the owner
    if (existing.user_id !== req.session.user_id) {
      return res.status(403).json({ message: 'You can only update your own events.' });
    }

    // Update with any provided fields
    const updatedEvent = await eventModel.update(event_id, req.body);

    return res.status(200).json(updatedEvent);

  } catch (err) {
    return next(err);
  }
};

// ====================================
// Delete Event (Auth Required, Owner Only)
// ====================================

const deleteEvent = async (req, res, next) => {
  try {
    const { event_id } = req.params;

    const existingEvent = await eventModel.find(event_id);

    // 404 — not found
    if (!existingEvent) {
      return res.status(404).send({ message: 'Event not found' });
    }

    // 403 — not owner
    if (existingEvent.user_id !== req.session.user_id) {
      return res.status(403).send({ message: 'Forbidden' });
    }

    const deletedEvent = await eventModel.remove(event_id);

    res.status(200).send(deletedEvent);
  } catch (err) {
    next(err);
  }
};

// ====================================
// List Events by User (Public)
// ====================================

const listUserEvents = async (req, res, next) => {
  try {
    const { user_id } = req.params;

    const events = await eventModel.listByUserId(user_id);

    res.status(200).send(events);
  } catch (err) {
    next(err);
  }
};

// ====================================
// Exports
// ====================================

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  listUserEvents,
};