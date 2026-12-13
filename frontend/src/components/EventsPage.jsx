import { useCallback, useEffect, useState } from 'react';
import { call } from '../api';
import Filters from './Filters';
import EventCard from './EventCard';
import EventForm from './EventForm';

/** Events dashboard: filters + cards (+ admin form). Owns data loading. */
export default function EventsPage({ token, isAdmin, notify }) {
  const [events, setEvents] = useState([]), [q, setQ] = useState({}), [editing, setEditing] = useState(null);
  const load = useCallback(async () => {
    const params = { ...q }; if (params.to) params.to = `${params.to}T23:59:59`;   // include the whole end day
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    try { setEvents(await call(qs ? `/events/search?${qs}` : '/events', { token })); } catch (e) { notify(e.message, true); }
  }, [q, token]);
  useEffect(() => { load(); }, [load]);
  const act = async (fn, ok) => { try { await fn(); notify(ok); load(); return true; } catch (e) { notify(e.message, true); return false; } };
  const req = (path, method, body) => call(path, { method, token, body });
  return (
    <div className="space-y-6">
      <Filters value={q} onChange={setQ} />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {events.map(ev => <EventCard key={ev.id} ev={ev} isAdmin={isAdmin}
          onBook={n => act(() => req(`/events/${ev.id}/book`, 'POST', { tickets: n }), `Booked ${n} ticket(s)!`)}
          onAddSeats={() => { const s = +prompt('Seats to add?'); s && act(() => req(`/events/${ev.id}/add-seats`, 'POST', { seats: s }), 'Seats added'); }}
          onEdit={setEditing}
          onDelete={() => confirm('Delete event?') && act(() => req(`/events/${ev.id}`, 'DELETE'), 'Deleted')} />)}
        {!events.length && <p className="text-slate-500">No upcoming events found.</p>}
      </div>
      {editing && (
        <div className="fixed inset-0 bg-black/40 grid place-items-center p-4 z-10"><div className="w-full max-w-3xl">
          <EventForm initial={editing} onCancel={() => setEditing(null)}
            onSubmit={async b => { if (await act(() => req(`/events/${editing.id}`, 'PUT', b), 'Event updated')) setEditing(null); }} />
        </div></div>)}
      {isAdmin && <EventForm onSubmit={b => act(() => req('/events', 'POST', b), 'Event created')} />}
    </div>);
}
