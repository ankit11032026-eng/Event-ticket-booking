import { useState } from 'react';
import { btn, inp, fmt, COLORS } from '../ui';

/** One event tile: details, ticket quantity + Book, and admin controls. */
export default function EventCard({ ev, isAdmin, onBook, onAddSeats, onEditPrice, onDelete }) {
  const [n, setN] = useState(1);
  const over = new Date(ev.starts_at) <= new Date(), sold = ev.seats === 0;
  return (
    <div className="bg-white rounded-2xl shadow hover:shadow-xl transition p-5 space-y-3">
      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${COLORS[ev.category] || 'bg-slate-100'}`}>{ev.category}</span>
      <h3 className="text-xl font-bold">{ev.name} <span className="text-xs text-slate-400">#{ev.code}</span></h3>
      <p className="text-slate-500 text-sm">📍 {ev.venue}<br />🗓️ {fmt(ev.starts_at)}</p>
      <div className="flex justify-between items-center"><b className="text-indigo-700 text-lg">₹{ev.price}</b>
        <span className={sold ? 'text-red-600 font-semibold' : 'text-slate-500 text-sm'}>{sold ? 'Sold out' : `${ev.seats} seats left`}</span></div>
      <div className="flex gap-2">
        <input aria-label="Tickets" type="number" min="1" max={ev.seats} className={inp + ' !w-20'} value={n} onChange={e => setN(+e.target.value)} />
        <button className={btn + ' flex-1'} disabled={sold || over} onClick={() => onBook(n)}>{over ? 'Started' : sold ? 'Sold out' : 'Book'}</button>
      </div>
      {isAdmin && <div className="flex gap-3 text-sm border-t pt-2">
        <button className="text-indigo-600" onClick={onAddSeats}>+ Seats</button>
        <button className="text-amber-600" onClick={onEditPrice}>Edit price</button>
        <button className="text-red-600" onClick={onDelete}>Delete</button></div>}
    </div>);
}
