import { inp, COLORS } from '../ui';
// [query key, input type, placeholder, accessible label]
const FIELDS = [['name', 'text', '🔍 Search by name', 'Search by name'], ['venue', 'text', '📍 Venue', 'Venue'],
  ['minPrice', 'number', 'Min price ₹', 'Min price'], ['maxPrice', 'number', 'Max price ₹', 'Max price'],
  ['from', 'date', 'From', 'From date'], ['to', 'date', 'To', 'To date']];

/** Controlled search/filter bar. */
export default function Filters({ value, onChange }) {
  const set = k => e => onChange({ ...value, [k]: e.target.value });
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-xl shadow">
      {FIELDS.map(([k, type, ph, label]) => <input key={k} type={type} aria-label={label} placeholder={ph} className={inp} value={value[k] || ''} onChange={set(k)} />)}
      <select aria-label="Category" className={inp} value={value.category || ''} onChange={set('category')}>
        <option value="">All categories</option>{Object.keys(COLORS).map(c => <option key={c}>{c}</option>)}</select>
    </div>);
}
