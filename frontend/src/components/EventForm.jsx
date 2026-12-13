import { useState } from 'react';
import { inp, btn, COLORS } from '../ui';
const EMPTY = { code: '', name: '', venue: '', category: 'concert', starts_at: '', price: '', seats: '' };

/** Admin form for creating an event. */
export default function EventForm({ onSubmit }) {
  const [f, setF] = useState(EMPTY);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = e => { e.preventDefault(); onSubmit({ ...f, price: +f.price, seats: +f.seats, starts_at: new Date(f.starts_at).toISOString() }); };
  return (
    <form onSubmit={submit} className="bg-white p-5 rounded-xl shadow grid sm:grid-cols-4 gap-3">
      <h3 className="sm:col-span-4 font-bold text-lg">➕ Add event (admin)</h3>
      {['code', 'name', 'venue'].map(k => <input key={k} aria-label={k} className={inp} placeholder={k} value={f[k]} onChange={set(k)} required />)}
      <select aria-label="category" className={inp} value={f.category} onChange={set('category')}>{Object.keys(COLORS).map(c => <option key={c}>{c}</option>)}</select>
      <input aria-label="date and time" className={inp} type="datetime-local" value={f.starts_at} onChange={set('starts_at')} required />
      <input aria-label="price" className={inp} type="number" placeholder="price" value={f.price} onChange={set('price')} required />
      <input aria-label="seats" className={inp} type="number" placeholder="seats" value={f.seats} onChange={set('seats')} required />
      <button className={btn}>Create</button>
    </form>);
}
