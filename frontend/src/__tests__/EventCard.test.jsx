import { render, screen, fireEvent } from '@testing-library/react';
import EventCard from '../components/EventCard';
const base = { id: 1, code: 'C1', name: 'Show', venue: 'Arena', category: 'concert', starts_at: new Date(Date.now() + 864e5).toISOString(), price: 100, seats: 5 };
const setup = (ev = {}, props = {}) => {
  const h = { onBook: vi.fn(), onAddSeats: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
  render(<EventCard ev={{ ...base, ...ev }} isAdmin={false} {...h} {...props} />); return h;
};

test('books the chosen number of tickets', () => {
  const h = setup(); fireEvent.change(screen.getByLabelText('Tickets'), { target: { value: '3' } });
  fireEvent.click(screen.getByRole('button', { name: 'Book' })); expect(h.onBook).toHaveBeenCalledWith(3);
});
test('Book is disabled when sold out', () => { setup({ seats: 0 }); expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled(); });
test('Book is disabled when event has started', () => {
  setup({ starts_at: new Date(Date.now() - 1000).toISOString() }); expect(screen.getByRole('button', { name: 'Started' })).toBeDisabled();
});
test('admin controls are hidden for normal users', () => { setup(); expect(screen.queryByText('Delete')).toBeNull(); });
test('admin can open full edit and delete', () => {
  const h = setup({}, { isAdmin: true });
  fireEvent.click(screen.getByRole('button', { name: 'Edit' })); expect(h.onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete' })); expect(h.onDelete).toHaveBeenCalled();
});
