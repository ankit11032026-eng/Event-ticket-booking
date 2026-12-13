const request = require('supertest'), os = require('os'), path = require('path'), fs = require('fs');
const { createDb } = require('../src/db'), { createApp } = require('../src/app');
let db, api, file, admin, user, other;
const future = () => new Date(Date.now() + 864e5).toISOString();
const past = () => new Date(Date.now() - 864e5).toISOString();
const ev = (o = {}) => ({ code: 'C1', name: 'Rock Night', venue: 'Arena', category: 'concert', starts_at: future(), price: 50, seats: 10, ...o });
const A = t => ({ Authorization: `Bearer ${t}` });
async function signup(email) {
  await api.post('/api/auth/register').send({ name: 'T', email, password: 'secret12' });
  return (await api.post('/api/auth/login').send({ email, password: 'secret12' })).body.token;
}
const mk = async (o) => (await api.post('/api/events').set(A(admin)).send(ev(o))).body;
const seats = id => db.prepare('SELECT seats FROM events WHERE id=?').get(id).seats;

beforeEach(async () => {
  file = path.join(os.tmpdir(), `t-${Date.now()}-${Math.random()}.db`);
  db = createDb(file); api = request(createApp(db));
  admin = await signup('admin@example.com'); user = await signup('u@x.com'); other = await signup('o@x.com');
});
afterEach(() => { db.close(); fs.rmSync(file, { force: true }); });

describe('auth & roles', () => {
  test('rejects unauthenticated requests', async () => expect((await api.get('/api/events')).status).toBe(401));
  test('non-admin cannot create events', async () => expect((await api.post('/api/events').set(A(user)).send(ev())).status).toBe(403));
  test('rejects duplicate email and bad login', async () => {
    expect((await api.post('/api/auth/register').send({ name: 'x', email: 'u@x.com', password: 'secret12' })).status).toBe(409);
    expect((await api.post('/api/auth/login').send({ email: 'u@x.com', password: 'nope' })).status).toBe(401);
  });
});

describe('events', () => {
  test('admin creates event; duplicate code rejected', async () => {
    expect((await api.post('/api/events').set(A(admin)).send(ev())).status).toBe(201);
    const dup = await api.post('/api/events').set(A(admin)).send(ev());
    expect(dup.status).toBe(409); expect(dup.body.error).toMatch(/code/i);
  });
  test('update to an existing code is rejected', async () => {
    await mk({ code: 'A' }); const b = await mk({ code: 'B' });
    expect((await api.put(`/api/events/${b.id}`).set(A(admin)).send({ code: 'A' })).status).toBe(409);
  });
  test('update and delete', async () => {
    const e = await mk();
    expect((await api.put(`/api/events/${e.id}`).set(A(admin)).send({ name: 'New' })).body.name).toBe('New');
    expect((await api.delete(`/api/events/${e.id}`).set(A(admin))).status).toBe(204);
  });
  test('list hides past events; search filters', async () => {
    await mk({ code: 'F', category: 'sports', price: 20 });
    db.prepare("INSERT INTO events(code,name,venue,category,starts_at,price,seats) VALUES('P','Old','V','concert',?,10,5)").run(past());
    expect((await api.get('/api/events').set(A(user))).body).toHaveLength(1);
    await mk({ code: 'G', category: 'concert', price: 90 });
    const r = await api.get('/api/events/search?category=concert&minPrice=60').set(A(user));
    expect(r.body.map(e => e.code)).toEqual(['G']);
  });
  test('admin adds seats; user cannot', async () => {
    const e = await mk();
    expect((await api.post(`/api/events/${e.id}/add-seats`).set(A(user)).send({ seats: 5 })).status).toBe(403);
    await api.post(`/api/events/${e.id}/add-seats`).set(A(admin)).send({ seats: 5 });
    expect(seats(e.id)).toBe(15);
  });
});

describe('booking', () => {
  test('books tickets, reduces seats, stores total', async () => {
    const e = await mk(); const r = await api.post(`/api/events/${e.id}/book`).set(A(user)).send({ tickets: 3 });
    expect(r.status).toBe(201); expect(r.body).toMatchObject({ tickets: 3, total: 150, status: 'confirmed' });
    expect(seats(e.id)).toBe(7);
  });
  test.each([[0], [-1], [1.5], ['2'], [11]])('rejects invalid ticket count %p; seats unchanged', async (n) => {
    const e = await mk(); const r = await api.post(`/api/events/${e.id}/book`).set(A(user)).send({ tickets: n });
    expect(r.status).toBe(400); expect(seats(e.id)).toBe(10);
  });
  test('cannot book a past event', async () => {
    const id = db.prepare("INSERT INTO events(code,name,venue,category,starts_at,price,seats) VALUES('P','Old','V','concert',?,10,5)").run(past()).lastInsertRowid;
    expect((await api.post(`/api/events/${id}/book`).set(A(user)).send({ tickets: 1 })).status).toBe(400);
  });
  test('never oversells', async () => {
    const e = await mk({ seats: 2 });
    const rs = await Promise.all([1, 2, 3].map(() => api.post(`/api/events/${e.id}/book`).set(A(user)).send({ tickets: 1 })));
    expect(rs.filter(r => r.status === 201)).toHaveLength(2); expect(seats(e.id)).toBe(0);
  });
});

describe('cancellation', () => {
  const book = async (n = 2) => { const e = await mk(); const b = (await api.post(`/api/events/${e.id}/book`).set(A(user)).send({ tickets: n })).body; return { e, b }; };
  test('owner cancels; seats returned; second cancel rejected', async () => {
    const { e, b } = await book();
    expect((await api.post(`/api/bookings/${b.id}/cancel`).set(A(user))).body.status).toBe('cancelled');
    expect(seats(e.id)).toBe(10);
    expect((await api.post(`/api/bookings/${b.id}/cancel`).set(A(user))).status).toBe(409);
  });
  test('other users cannot cancel', async () => {
    const { b } = await book(); expect((await api.post(`/api/bookings/${b.id}/cancel`).set(A(other))).status).toBe(403);
  });
  test('cannot cancel after event started', async () => {
    const { e, b } = await book(); db.prepare('UPDATE events SET starts_at=? WHERE id=?').run(past(), e.id);
    expect((await api.post(`/api/bookings/${b.id}/cancel`).set(A(user))).status).toBe(400);
  });
  test('GET /bookings/me lists only own bookings', async () => {
    await book(); expect((await api.get('/api/bookings/me').set(A(user))).body).toHaveLength(1);
    expect((await api.get('/api/bookings/me').set(A(other))).body).toHaveLength(0);
  });
});
