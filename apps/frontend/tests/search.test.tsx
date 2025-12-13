import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SearchFilters from '../components/SearchFilters';
import '@testing-library/jest-dom';

describe('SearchFilters', () => {
    it('debounces search input', async () => {
        const onSearch = jest.fn();
        render(<SearchFilters onSearch={onSearch} />);

        const input = screen.getByPlaceholderText(/search/i);
        fireEvent.change(input, { target: { value: 'test' } });

        // Should not call immediately
        expect(onSearch).not.toHaveBeenCalled();

        // Wait for debounce
        await waitFor(() => {
            expect(onSearch).toHaveBeenCalledWith(expect.objectContaining({ q: 'test' }));
        }, { timeout: 500 });
    });
});
