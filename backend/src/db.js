const Database = require('better-sqlite3');
/** Opens (and migrates) a file-backed SQLite database. */
function createDb(file = process.env.DB_FILE || 'tickets.db') {
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.exec(`
  CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user');
  CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, venue TEXT NOT NULL, category TEXT NOT NULL, starts_at TEXT NOT NULL, price REAL NOT NULL, seats INTEGER NOT NULL CHECK(seats >= 0));
  CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, event_id INTEGER NOT NULL, tickets INTEGER NOT NULL, total REAL NOT NULL, booked_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'confirmed');`);
  return db;
}
module.exports = { createDb };
