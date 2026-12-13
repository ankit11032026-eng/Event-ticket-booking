import { render, screen, fireEvent } from '@testing-library/react';
import EventForm from '../components/EventForm';
const ev = { id: 1, code: 'C1', name: 'Show', venue: 'Arena', category: 'sports', starts_at: '2030-06-01T10:30:00.000Z', price: 99.5, seats: 7 };

test('create mode submits numbers and an ISO date', () => {
  const onSubmit = vi.fn(); render(<EventForm onSubmit={onSubmit} />);
  for (const [l, v] of [['code', 'X1'], ['name', 'N'], ['venue', 'V'], ['price', '50'], ['seats', '10']]) fireEvent.change(screen.getByLabelText(l), { target: { value: v } });
  fireEvent.change(screen.getByLabelText('date and time'), { target: { value: '2030-01-01T10:00' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ code: 'X1', price: 50, seats: 10, starts_at: new Date('2030-01-01T10:00').toISOString() }));
});
test('edit mode is prefilled and offers Save changes', () => {
  render(<EventForm initial={ev} onSubmit={vi.fn()} />);
  expect(screen.getByLabelText('name')).toHaveValue('Show'); expect(screen.getByLabelText('category')).toHaveValue('sports');
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
});
test('edit mode submits updated values', () => {
  const onSubmit = vi.fn(); render(<EventForm initial={ev} onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText('price'), { target: { value: '120' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ code: 'C1', price: 120, seats: 7 }));
});
test('Cancel button calls onCancel', () => {
  const onCancel = vi.fn(); render(<EventForm initial={ev} onSubmit={vi.fn()} onCancel={onCancel} />);
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' })); expect(onCancel).toHaveBeenCalled();
});
