const { validateEvent, requireWholeNumber } = require('../src/validators');
const { HttpError } = require('../src/errors');
const ok = { code: 'A', name: 'n', venue: 'v', category: 'concert', starts_at: '2030-01-01T10:00:00Z', price: 10, seats: 5 };

describe('validateEvent', () => {
  test('accepts a valid event and allows zero seats', () => {
    expect(() => validateEvent(ok)).not.toThrow();
    expect(() => validateEvent({ ...ok, seats: 0 })).not.toThrow();
  });
  test.each([['code', ''], ['name', undefined], ['starts_at', 'not-a-date'], ['price', -1], ['price', '10'], ['seats', 1.5], ['seats', -1]])(
    'rejects invalid %s = %p with HttpError', (k, v) => expect(() => validateEvent({ ...ok, [k]: v })).toThrow(HttpError));
});
describe('requireWholeNumber', () => {
  test.each([[0], [1.5], ['3'], [NaN], [null]])('rejects %p', v => expect(() => requireWholeNumber(v, 'tickets')).toThrow(/tickets/));
  test('accepts 1', () => expect(() => requireWholeNumber(1, 'tickets')).not.toThrow());
});
