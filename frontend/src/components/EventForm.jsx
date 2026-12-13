import { useState } from 'react';
import { inp, btn, COLORS } from '../ui';
const EMPTY = { code: '', name: '', venue: '', category: 'concert', starts_at: '', price: '', seats: '' };
/** ISO string -> value for <input type="datetime-local"> in the user's timezone. */
const toLocal = iso => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

/** Admin form: creates an event, or edits one when `initial` is given. */
export default function EventForm({ initial, onSubmit, onCancel }) {
  const editing = Boolean(initial);
  const [f, setF] = useState(editing ? { ...initial, starts_at: toLocal(initial.starts_at) } : EMPTY);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = e => {
    e.preventDefault();
    const { code, name, venue, category } = f;
    onSubmit({ code, name, venue, category, price: +f.price, seats: +f.seats, starts_at: new Date(f.starts_at).toISOString() });
  };
  return (
    <form onSubmit={submit} className="bg-white p-5 rounded-xl shadow grid sm:grid-cols-4 gap-3">
      <h3 className="sm:col-span-4 font-bold text-lg">{editing ? '✏️ Edit event' : '➕ Add event (admin)'}</h3>
      {['code', 'name', 'venue'].map(k => <input key={k} aria-label={k} className={inp} placeholder={k} value={f[k]} onChange={set(k)} required />)}
      <select aria-label="category" className={inp} value={f.category} onChange={set('category')}>{Object.keys(COLORS).map(c => <option key={c}>{c}</option>)}</select>
      <input aria-label="date and time" className={inp} type="datetime-local" value={f.starts_at} onChange={set('starts_at')} required />
      <input aria-label="price" className={inp} type="number" step="0.01" placeholder="price" value={f.price} onChange={set('price')} required />
      <input aria-label="seats" className={inp} type="number" placeholder="seats" value={f.seats} onChange={set('seats')} required />
      <div className="flex gap-2">
        <button className={btn + ' flex-1'}>{editing ? 'Save changes' : 'Create'}</button>
        {onCancel && <button type="button" className="px-4 py-2 rounded-lg border" onClick={onCancel}>Cancel</button>}
      </div>
    </form>);
}
