const { bad } = require('./errors');

/** Throws a 400 unless `value` is a whole number >= min. */
function requireWholeNumber(value, field, min = 1) {
  if (!Number.isInteger(value) || value < min) throw bad(`${field} must be a whole number of at least ${min}`);
}

/** Validates a full event payload (used for both create and update). */
function validateEvent(e) {
  for (const k of ['code', 'name', 'venue', 'category', 'starts_at'])
    if (!e[k] || typeof e[k] !== 'string') throw bad(`${k} is required`);
  if (Number.isNaN(Date.parse(e.starts_at))) throw bad('starts_at must be a valid date');
  if (typeof e.price !== 'number' || e.price < 0) throw bad('price must be a number >= 0');
  requireWholeNumber(e.seats, 'seats', 0);
}
module.exports = { validateEvent, requireWholeNumber };
