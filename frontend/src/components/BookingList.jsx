import { fmt } from '../ui';

/** Presentational list of the user's bookings; Cancel only for confirmed, not-yet-started ones. */
export default function BookingList({ rows, onCancel }) {
  return (
    <div className="space-y-3">
      {rows.map(b => (
        <div key={b.id} className="bg-white p-4 rounded-xl shadow flex flex-wrap justify-between items-center gap-3">
          <div><b>{b.event_name}</b><p className="text-sm text-slate-500">{b.tickets} ticket(s) · ₹{b.total} · booked {fmt(b.booked_at)}</p></div>
          <div className="flex items-center gap-3">
            <span className={`text-xs px-2 py-1 rounded-full ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>{b.status}</span>
            {b.status === 'confirmed' && new Date(b.event_starts_at) > new Date() && <button className="text-red-600 font-medium" onClick={() => onCancel(b.id)}>Cancel</button>}
          </div>
        </div>))}
      {!rows.length && <p className="text-slate-500">No bookings yet.</p>}
    </div>);
}
