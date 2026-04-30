// ====================================
// Setup
// ====================================

require('dotenv').config();

const pool = require('./pool');
const bcrypt = require('bcrypt');

const seed = async () => {
  try {
    console.log('🌱 Seeding database...');

    // ====================================
    // Drop Tables (order matters)
    // ====================================
    await pool.query(`DROP TABLE IF EXISTS rsvps;`);
    await pool.query(`DROP TABLE IF EXISTS events;`);
    await pool.query(`DROP TABLE IF EXISTS users;`);

    // ====================================
    // Create Tables
    // ====================================

    await pool.query(`
      CREATE TABLE users (
        user_id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
      );
    `);

    await pool.query(`
      CREATE TABLE events (
        event_id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        location TEXT NOT NULL,
        event_type TEXT NOT NULL,
        max_capacity INTEGER NOT NULL,
        user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE
      );
    `);

    await pool.query(`
      CREATE TABLE rsvps (
        rsvp_id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
        event_id INTEGER REFERENCES events(event_id) ON DELETE CASCADE,
        UNIQUE (user_id, event_id)
      );
    `);

    // ====================================
    // Seed Users
    // ====================================

    const users = ['alice', 'bob', 'charlie', 'diana'];

    const userIds = [];

    for (let username of users) {
      const hash = await bcrypt.hash('password123', 10);

      const { rows } = await pool.query(
        `INSERT INTO users (username, password_hash)
         VALUES ($1, $2)
         RETURNING user_id;`,
        [username, hash]
      );

      userIds.push(rows[0].user_id);
    }

    // ====================================
    // Seed Events (random-ish)
    // ====================================

    const eventTypes = [
      'conference',
      'workshop',
      'social',
      'networking',
      'concert',
      'sports',
      'fundraiser',
      'other',
    ];

    const titles = [
      'Midnight Coding Jam',
      'React Deep Dive',
      'Startup Pitch Night',
      'Yoga in the Park',
      'Live Jazz & Chill',
      'Hackathon Madness',
      'Art & Coffee Meetup',
      'Basketball Tournament',
      'Charity Gala Night',
      'Board Game Bash',
    ];

    const locations = [
      'New York, NY',
      'Brooklyn, NY',
      'Queens, NY',
      'Jersey City, NJ',
      'Hoboken, NJ',
      'Central Park, NY',
      'SoHo, NY',
    ];

    const eventIds = [];

    for (let i = 0; i < 12; i++) {
      const title = titles[Math.floor(Math.random() * titles.length)];
      const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const user_id = userIds[Math.floor(Math.random() * userIds.length)];

      const { rows } = await pool.query(
        `INSERT INTO events 
        (title, description, date, location, event_type, max_capacity, user_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING event_id;`,
        [
          title,
          'A very cool event you should totally attend.',
          `2025-0${Math.ceil(Math.random() * 9)}-${10 + Math.floor(Math.random() * 10)}`,
          location,
          type,
          10 + Math.floor(Math.random() * 90),
          user_id,
        ]
      );

      eventIds.push(rows[0].event_id);
    }

    // ====================================
    // Seed RSVPs (random but unique)
    // ====================================

    for (let user_id of userIds) {
      for (let event_id of eventIds) {
        // random chance of RSVP
        if (Math.random() > 0.6) {
          await pool.query(
            `INSERT INTO rsvps (user_id, event_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING;`,
            [user_id, event_id]
          );
        }
      }
    }

    console.log('✅ Seed complete!');
    process.exit();
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();