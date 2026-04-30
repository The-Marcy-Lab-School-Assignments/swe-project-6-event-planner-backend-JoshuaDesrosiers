// ====================================
// Imports / Constants
// ====================================

require('dotenv').config();

const path = require('path');
const express = require('express');
const cookieSession = require('cookie-session');

const logRoutes = require('./middleware/logRoutes');
const checkAuthentication = require('./middleware/checkAuthentication');

const { register, login, getMe, logout } = require('./controllers/authControllers');
const { listEvents, createEvent, getEvent, updateEvent, deleteEvent, listUserEvents } = require('./controllers/eventControllers');
const { updateUser, deleteUser } = require('./controllers/userControllers');
const { addRSVP, removeRSVP, listUserRSVPs } = require('./controllers/rsvpControllers');

const app = express();



const PORT = process.env.PORT || 8080;
const pathToFrontend =
  process.env.NODE_ENV === 'production' ? '../frontend/dist' : '../frontend';

// ====================================
// Middleware
// ====================================

app.use(logRoutes);

app.use(
  cookieSession({
    name: 'session',
    secret: process.env.SESSION_SECRET,
    maxAge: 24 * 60 * 60 * 1000,
  })
);

app.use(express.json());
app.use(express.static(path.join(__dirname, pathToFrontend)));

// ====================================
// Auth Routes (Public)
// ====================================

app.post('/api/auth/register', register);
app.post('/api/auth/login', login);
app.get('/api/auth/me', getMe);
app.delete('/api/auth/logout', logout);

// ====================================
// Event Routes
// ====================================

// Public
app.get('/api/events', listEvents);

// Protected
app.post('/api/events', checkAuthentication, createEvent);
app.get('/api/events/:event_id', checkAuthentication, getEvent);
app.patch('/api/events/:event_id', checkAuthentication, updateEvent);
app.delete('/api/events/:event_id', checkAuthentication, deleteEvent);

// User-specific events (public)
app.get('/api/users/:user_id/events', listUserEvents);

// ====================================
// User Routes (Auth Required)
// ====================================

app.patch('/api/users/:user_id', checkAuthentication, updateUser);
app.delete('/api/users/:user_id', checkAuthentication, deleteUser);

// ====================================
// RSVP Routes
// ====================================

// Create RSVP (auth required)
app.post('/api/events/:event_id/rsvps', checkAuthentication, addRSVP);

// Delete RSVP (auth required)
app.delete('/api/events/:event_id/rsvps', checkAuthentication, removeRSVP);

// Get all RSVPed events for a user (public)
app.get('/api/users/:user_id/rsvps', listUserRSVPs);

// ====================================
// Global Error Handling
// ====================================

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send({ message: 'Internal Server Error' });
});

// ====================================
// Serve Frontend (SPA fallback)
// ====================================

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, pathToFrontend, 'index.html'));
});

// ====================================
// Listen
// ====================================

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});