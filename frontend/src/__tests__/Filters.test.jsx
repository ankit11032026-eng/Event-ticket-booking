import { render, screen, fireEvent } from '@testing-library/react';
import Filters from '../components/Filters';

test.each([['Search by name', 'name', 'abc'], ['Venue', 'venue', 'Arena'], ['Min price', 'minPrice', '100'],
  ['Max price', 'maxPrice', '900'], ['From date', 'from', '2026-12-25'], ['To date', 'to', '2026-12-31']])(
  '%s input reports its change', (label, key, val) => {
    const onChange = vi.fn(); render(<Filters value={{}} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(label), { target: { value: val } });
    expect(onChange).toHaveBeenCalledWith({ [key]: val });
  });
test('category select reports its change', () => {
  const onChange = vi.fn(); render(<Filters value={{}} onChange={onChange} />);
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'sports' } });
  expect(onChange).toHaveBeenCalledWith({ category: 'sports' });
});
