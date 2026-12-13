import { useCallback, useEffect, useState } from 'react';
import { call } from './api';
import Auth from './components/Auth';
import EventsPage from './components/EventsPage';
import BookingList from './components/BookingList';

function BookingsPage({ token, notify }) {
  const [rows, setRows] = useState([]);
  const load = useCallback(() => call('/bookings/me', { token }).then(setRows).catch(e => notify(e.message, true)), [token]);
  useEffect(() => { load(); }, [load]);
  const cancel = async id => { try { await call(`/bookings/${id}/cancel`, { method: 'POST', token }); notify('Booking cancelled'); load(); } catch (e) { notify(e.message, true); } };
  return <BookingList rows={rows} onCancel={cancel} />;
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
        {tab === 'events' ? <EventsPage token={session.token} isAdmin={session.user.role === 'admin'} notify={notify} /> : <BookingsPage token={session.token} notify={notify} />}
      </main>
      {toast && <div className={`fixed bottom-5 right-5 text-white px-5 py-3 rounded-xl shadow-lg ${toast.error ? 'bg-red-600' : 'bg-green-600'}`}>{toast.msg}</div>}
    </div>
  );
}
