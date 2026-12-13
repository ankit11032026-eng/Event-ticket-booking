const express = require('express'), bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken'), cors = require('cors');
const { makeServices, HttpError } = require('./services');
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

/** Builds the Express app (HTTP layer only: parsing, auth, status codes). */
function createApp(db, now) {
  const s = makeServices(db, now), app = express();
  app.use(cors(), express.json());
  // handlers return [status, body]; errors flow to the error middleware
  const h = fn => (req, res, next) => { try { const [c, b] = fn(req); b === undefined ? res.sendStatus(c) : res.status(c).json(b); } catch (e) { next(e); } };
  const auth = (req, _res, next) => {
    try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET); next(); }
    catch { next(new HttpError(401, 'Authentication required')); }
  };
  const adminOnly = (req, _res, next) => req.user.role === 'admin' ? next() : next(new HttpError(403, 'Admin only'));
  const id = req => Number(req.params.id);

  app.post('/api/auth/register', h(req => {
    const { name, email, password } = req.body;
    if (!name || !/\S+@\S+/.test(email || '') || (password || '').length < 6) throw new HttpError(400, 'name, valid email and 6+ char password required');
    if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email)) throw new HttpError(409, 'Email already registered');
    const role = email === (process.env.ADMIN_EMAIL || 'admin@example.com') ? 'admin' : 'user';
    db.prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)').run(name, email, bcrypt.hashSync(password, 8), role);
    return [201, { message: 'registered' }];
  }));
  app.post('/api/auth/login', h(req => {
    const u = db.prepare('SELECT * FROM users WHERE email=?').get(req.body.email || '');
    if (!u || !bcrypt.compareSync(req.body.password || '', u.password_hash)) throw new HttpError(401, 'Invalid credentials');
    const user = { id: u.id, name: u.name, role: u.role };
    return [200, { token: jwt.sign(user, SECRET, { expiresIn: '8h' }), user }];
  }));

  app.use('/api/events', auth);
  app.get('/api/events', h(() => [200, s.events.list()]));
  app.get('/api/events/search', h(req => [200, s.events.search(req.query)]));   // before /:id
  app.post('/api/events', adminOnly, h(req => [201, s.events.create(req.body)]));
  app.put('/api/events/:id', adminOnly, h(req => [200, s.events.update(id(req), req.body)]));
  app.delete('/api/events/:id', adminOnly, h(req => { s.events.remove(id(req)); return [204]; }));
  app.post('/api/events/:id/add-seats', adminOnly, h(req => [200, s.events.addSeats(id(req), req.body.seats)]));
  app.post('/api/events/:id/book', h(req => [201, s.bookings.book(req.user.id, id(req), req.body.tickets)]));

  app.use('/api/bookings', auth);
  app.get('/api/bookings/me', h(req => [200, s.bookings.mine(req.user.id)]));
  app.post('/api/bookings/:id/cancel', h(req => [200, s.bookings.cancel(req.user.id, id(req))]));

  app.use((e, _req, res, _next) => res.status(e.status || 500).json({ error: e.status ? e.message : 'Internal server error' }));
  return app;
}
module.exports = { createApp };
