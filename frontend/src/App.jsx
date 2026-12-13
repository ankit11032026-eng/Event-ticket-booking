import { useCallback, useEffect, useState } from 'react';

const call = async (path, { method = 'GET', body, token } = {}) => {
  const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  const d = r.status === 204 ? {} : await r.json();
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
};
const inp = 'border border-slate-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-400';
const btn = 'px-4 py-2 rounded-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition';
const fmt = d => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const COLORS = { concert: 'bg-pink-100 text-pink-700', conference: 'bg-sky-100 text-sky-700', sports: 'bg-green-100 text-green-700', theatre: 'bg-amber-100 text-amber-700' };

function Auth({ onAuth }) {
  const [mode, setMode] = useState('login'), [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setErr('');
    try {
      if (mode === 'register') await call('/auth/register', { method: 'POST', body: f });
      onAuth(await call('/auth/login', { method: 'POST', body: f }));
    } catch (x) { setErr(x.message); }
  };
  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-4">
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm space-y-4">
        <h1 className="text-3xl font-bold text-indigo-700">🎟️ TicketNest</h1>
        <p className="text-slate-500 text-sm">{mode === 'login' ? 'Welcome back!' : 'Create your account'}</p>
        {mode === 'register' && <input className={inp} placeholder="Name" value={f.name} onChange={set('name')} required />}
        <input className={inp} type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
        <input className={inp} type="password" placeholder="Password (6+ chars)" value={f.password} onChange={set('password')} required />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button className={btn + ' w-full'}>{mode === 'login' ? 'Log in' : 'Register'}</button>
        <button type="button" className="text-sm text-indigo-600 w-full" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'New here? Register' : 'Have an account? Log in'}</button>
      </form>
    </div>
  );
}

function Events({ token, isAdmin, notify }) {
  const [events, setEvents] = useState([]), [q, setQ] = useState({ name: '', category: '', maxPrice: '' }), [qty, setQty] = useState({});
  const [form, setForm] = useState({ code: '', name: '', venue: '', category: 'concert', starts_at: '', price: '', seats: '' });
  const load = useCallback(async () => {
    const qs = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
    try { setEvents(await call(qs ? `/events/search?${qs}` : '/events', { token })); } catch (e) { notify(e.message, true); }
  }, [q, token]);
  useEffect(() => { load(); }, [load]);
  const act = async (fn, ok) => { try { await fn(); notify(ok); load(); } catch (e) { notify(e.message, true); } };
  const create = e => { e.preventDefault(); act(() => call('/events', { method: 'POST', token, body: { ...form, price: +form.price, seats: +form.seats, starts_at: new Date(form.starts_at).toISOString() } }), 'Event created'); };

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl shadow">
        <input className={inp} placeholder="🔍 Search by name" value={q.name} onChange={e => setQ({ ...q, name: e.target.value })} />
        <select className={inp} value={q.category} onChange={e => setQ({ ...q, category: e.target.value })}>
          <option value="">All categories</option>{Object.keys(COLORS).map(c => <option key={c}>{c}</option>)}</select>
        <input className={inp} type="number" placeholder="Max price ₹" value={q.maxPrice} onChange={e => setQ({ ...q, maxPrice: e.target.value })} />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {events.map(ev => {
          const over = new Date(ev.starts_at) <= new Date(), sold = ev.seats === 0, n = qty[ev.id] || 1;
          return (
            <div key={ev.id} className="bg-white rounded-2xl shadow hover:shadow-xl transition p-5 space-y-3">
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${COLORS[ev.category] || 'bg-slate-100'}`}>{ev.category}</span>
              <h3 className="text-xl font-bold">{ev.name} <span className="text-xs text-slate-400">#{ev.code}</span></h3>
              <p className="text-slate-500 text-sm">📍 {ev.venue}<br />🗓️ {fmt(ev.starts_at)}</p>
              <div className="flex justify-between items-center"><b className="text-indigo-700 text-lg">₹{ev.price}</b>
                <span className={sold ? 'text-red-600 font-semibold' : 'text-slate-500 text-sm'}>{sold ? 'Sold out' : `${ev.seats} seats left`}</span></div>
              <div className="flex gap-2">
                <input type="number" min="1" max={ev.seats} className={inp + ' !w-20'} value={n} onChange={e => setQty({ ...qty, [ev.id]: +e.target.value })} />
                <button className={btn + ' flex-1'} disabled={sold || over}
                  onClick={() => act(() => call(`/events/${ev.id}/book`, { method: 'POST', token, body: { tickets: n } }), `Booked ${n} ticket(s)!`)}>
                  {over ? 'Started' : sold ? 'Sold out' : 'Book'}</button>
              </div>
              {isAdmin && <div className="flex gap-2 text-sm border-t pt-2">
                <button className="text-indigo-600" onClick={() => { const s = +prompt('Seats to add?'); s && act(() => call(`/events/${ev.id}/add-seats`, { method: 'POST', token, body: { seats: s } }), 'Seats added'); }}>+ Seats</button>
                <button className="text-amber-600" onClick={() => { const p = prompt('New price?', ev.price); p && act(() => call(`/events/${ev.id}`, { method: 'PUT', token, body: { price: +p } }), 'Updated'); }}>Edit price</button>
                <button className="text-red-600" onClick={() => confirm('Delete event?') && act(() => call(`/events/${ev.id}`, { method: 'DELETE', token }), 'Deleted')}>Delete</button></div>}
            </div>);
        })}
        {!events.length && <p className="text-slate-500">No upcoming events found.</p>}
      </div>
      {isAdmin && (
        <form onSubmit={create} className="bg-white p-5 rounded-xl shadow grid sm:grid-cols-4 gap-3">
          <h3 className="sm:col-span-4 font-bold text-lg">➕ Add event (admin)</h3>
          {['code', 'name', 'venue'].map(k => <input key={k} className={inp} placeholder={k} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} required />)}
          <select className={inp} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{Object.keys(COLORS).map(c => <option key={c}>{c}</option>)}</select>
          <input className={inp} type="datetime-local" value={form.starts_at} onChange={e => setForm({ ...form, starts_at: e.target.value })} required />
          <input className={inp} type="number" placeholder="price" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
          <input className={inp} type="number" placeholder="seats" value={form.seats} onChange={e => setForm({ ...form, seats: e.target.value })} required />
          <button className={btn}>Create</button>
        </form>)}
    </div>
  );
}

function Bookings({ token, notify }) {
  const [rows, setRows] = useState([]);
  const load = useCallback(() => call('/bookings/me', { token }).then(setRows).catch(e => notify(e.message, true)), [token]);
  useEffect(() => { load(); }, [load]);
  const cancel = async id => { try { await call(`/bookings/${id}/cancel`, { method: 'POST', token }); notify('Booking cancelled'); load(); } catch (e) { notify(e.message, true); } };
  return (
    <div className="space-y-3">
      {rows.map(b => (
        <div key={b.id} className="bg-white p-4 rounded-xl shadow flex flex-wrap justify-between items-center gap-3">
          <div><b>{b.event_name}</b><p className="text-sm text-slate-500">{b.tickets} ticket(s) · ₹{b.total} · booked {fmt(b.booked_at)}</p></div>
          <div className="flex items-center gap-3">
            <span className={`text-xs px-2 py-1 rounded-full ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>{b.status}</span>
            {b.status === 'confirmed' && new Date(b.event_starts_at) > new Date() && <button className="text-red-600 font-medium" onClick={() => cancel(b.id)}>Cancel</button>}
          </div>
        </div>))}
      {!rows.length && <p className="text-slate-500">No bookings yet.</p>}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('session') || 'null'));
  const [tab, setTab] = useState('events'), [toast, setToast] = useState(null);
  const notify = (msg, error) => { setToast({ msg, error }); setTimeout(() => setToast(null), 3000); };
  const onAuth = s => { localStorage.setItem('session', JSON.stringify(s)); setSession(s); };
  if (!session) return <Auth onAuth={onAuth} />;
  return (
    <div>
      <header className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">🎟️ TicketNest</h1>
          <nav className="flex items-center gap-4">
            {['events', 'bookings'].map(t => <button key={t} onClick={() => setTab(t)} className={`capitalize pb-1 ${tab === t ? 'border-b-2 border-white' : 'opacity-70'}`}>{t === 'bookings' ? 'My Bookings' : 'Events'}</button>)}
            <span className="text-sm opacity-80">Hi, {session.user.name}{session.user.role === 'admin' && ' (admin)'}</span>
            <button className="bg-white/20 px-3 py-1 rounded-lg" onClick={() => { localStorage.removeItem('session'); setSession(null); }}>Logout</button>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-4">
        {tab === 'events' ? <Events token={session.token} isAdmin={session.user.role === 'admin'} notify={notify} /> : <Bookings token={session.token} notify={notify} />}
      </main>
      {toast && <div className={`fixed bottom-5 right-5 text-white px-5 py-3 rounded-xl shadow-lg ${toast.error ? 'bg-red-600' : 'bg-green-600'}`}>{toast.msg}</div>}
    </div>
  );
}
