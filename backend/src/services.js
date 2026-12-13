/** Error carrying an HTTP status so the web layer stays thin. */
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const bad = m => new HttpError(400, m);

function validateEvent(e) {
  for (const k of ['code', 'name', 'venue', 'category', 'starts_at'])
    if (!e[k] || typeof e[k] !== 'string') throw bad(`${k} is required`);
  if (Number.isNaN(Date.parse(e.starts_at))) throw bad('starts_at must be a valid date');
  if (typeof e.price !== 'number' || e.price < 0) throw bad('price must be a number >= 0');
  if (!Number.isInteger(e.seats) || e.seats < 0) throw bad('seats must be a whole number >= 0');
}

/** Business logic. `now` is injectable so time rules stay testable. */
function makeServices(db, now = () => new Date()) {
  const byId = id => db.prepare('SELECT * FROM events WHERE id=?').get(id);
  const existing = id => byId(id) || (() => { throw new HttpError(404, 'Event not found'); })();
  const started = ev => new Date(ev.starts_at) <= now();
  const checkCode = (code, id = 0) => {
    if (db.prepare('SELECT 1 FROM events WHERE code=? AND id!=?').get(code, id)) throw new HttpError(409, 'Event code already exists');
  };

  const events = {
    create(b) {
      validateEvent(b); checkCode(b.code);
      const r = db.prepare('INSERT INTO events(code,name,venue,category,starts_at,price,seats) VALUES(?,?,?,?,?,?,?)')
        .run(b.code, b.name, b.venue, b.category, new Date(b.starts_at).toISOString(), b.price, b.seats);
      return byId(r.lastInsertRowid);
    },
    update(id, b) {
      const merged = { ...existing(id), ...b, id }; validateEvent(merged); checkCode(merged.code, id);
      db.prepare('UPDATE events SET code=?,name=?,venue=?,category=?,starts_at=?,price=?,seats=? WHERE id=?')
        .run(merged.code, merged.name, merged.venue, merged.category, new Date(merged.starts_at).toISOString(), merged.price, merged.seats, id);
      return byId(id);
    },
    remove(id) { existing(id); db.prepare('DELETE FROM events WHERE id=?').run(id); },
    list() { return db.prepare('SELECT * FROM events WHERE starts_at > ? ORDER BY starts_at').all(now().toISOString()); },
    search(q) {
      const where = ['starts_at > ?'], args = [now().toISOString()];
      const add = (cond, v) => { where.push(cond); args.push(v); };
      if (q.name) add('name LIKE ?', `%${q.name}%`);
      if (q.venue) add('venue LIKE ?', `%${q.venue}%`);
      if (q.category) add('category = ?', q.category);
      if (q.from) add('starts_at >= ?', new Date(q.from).toISOString());
      if (q.to) add('starts_at <= ?', new Date(q.to).toISOString());
      if (q.minPrice) add('price >= ?', Number(q.minPrice));
      if (q.maxPrice) add('price <= ?', Number(q.maxPrice));
      return db.prepare(`SELECT * FROM events WHERE ${where.join(' AND ')} ORDER BY starts_at`).all(...args);
    },
    addSeats(id, n) {
      if (!Number.isInteger(n) || n < 1) throw bad('seats must be a whole number of at least 1');
      existing(id); db.prepare('UPDATE events SET seats=seats+? WHERE id=?').run(n, id); return byId(id);
    },
  };

  const bookings = {
    /** Atomic: the conditional UPDATE guarantees seats never go negative. */
    book: db.transaction((userId, eventId, tickets) => {
      const ev = existing(eventId);
      if (!Number.isInteger(tickets) || tickets < 1) throw bad('tickets must be a whole number of at least 1');
      if (started(ev)) throw bad('This event has already started');
      const r = db.prepare('UPDATE events SET seats=seats-? WHERE id=? AND seats>=?').run(tickets, eventId, tickets);
      if (!r.changes) throw bad('Not enough seats available');
      const total = Math.round(ev.price * tickets * 100) / 100;
      const id = db.prepare('INSERT INTO bookings(user_id,event_id,tickets,total,booked_at) VALUES(?,?,?,?,?)')
        .run(userId, eventId, tickets, total, now().toISOString()).lastInsertRowid;
      return db.prepare('SELECT * FROM bookings WHERE id=?').get(id);
    }),
    cancel: db.transaction((userId, id) => {
      const b = db.prepare('SELECT * FROM bookings WHERE id=?').get(id);
      if (!b) throw new HttpError(404, 'Booking not found');
      if (b.user_id !== userId) throw new HttpError(403, 'You can only cancel your own bookings');
      if (b.status === 'cancelled') throw new HttpError(409, 'Booking is already cancelled');
      if (started(byId(b.event_id))) throw bad('Event has already started');
      db.prepare("UPDATE bookings SET status='cancelled' WHERE id=?").run(id);
      db.prepare('UPDATE events SET seats=seats+? WHERE id=?').run(b.tickets, b.event_id);
      return db.prepare('SELECT * FROM bookings WHERE id=?').get(id);
    }),
    mine: userId => db.prepare(`SELECT b.*, e.name event_name, e.starts_at event_starts_at FROM bookings b
      JOIN events e ON e.id=b.event_id WHERE b.user_id=? ORDER BY b.id DESC`).all(userId),
  };
  return { events, bookings };
}
module.exports = { makeServices, HttpError };
