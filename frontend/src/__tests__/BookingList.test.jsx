import { render, screen, fireEvent } from '@testing-library/react';
import BookingList from '../components/BookingList';
const row = (o = {}) => ({ id: 1, event_name: 'Show', tickets: 2, total: 200, booked_at: new Date().toISOString(), status: 'confirmed', event_starts_at: new Date(Date.now() + 864e5).toISOString(), ...o });

test('confirmed future booking can be cancelled', () => {
  const onCancel = vi.fn(); render(<BookingList rows={[row()]} onCancel={onCancel} />);
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' })); expect(onCancel).toHaveBeenCalledWith(1);
});
test('no Cancel for cancelled bookings', () => { render(<BookingList rows={[row({ status: 'cancelled' })]} onCancel={vi.fn()} />); expect(screen.queryByText('Cancel')).toBeNull(); });
test('no Cancel once the event has started', () => {
  render(<BookingList rows={[row({ event_starts_at: new Date(Date.now() - 1000).toISOString() })]} onCancel={vi.fn()} />); expect(screen.queryByText('Cancel')).toBeNull();
});
test('shows an empty state', () => { render(<BookingList rows={[]} onCancel={vi.fn()} />); expect(screen.getByText('No bookings yet.')).toBeInTheDocument(); });
