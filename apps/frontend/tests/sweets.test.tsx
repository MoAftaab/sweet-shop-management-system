import { render, screen, waitFor } from '@testing-library/react';
import Home from '../app/page';
import '@testing-library/jest-dom';

// Mock API
jest.mock('../lib/api', () => ({
    getSweets: jest.fn(),
}));

import { getSweets } from '../lib/api';

describe('Sweets List', () => {
    it('renders sweets from api', async () => {
        (getSweets as jest.Mock).mockResolvedValue({
            data: [
                { id: '1', name: 'Test Sweet', price: 10, image_url: 'http://example.com/img.jpg' }
            ],
            total: 1
        });

        render(<Home />);

        expect(screen.getByText(/loading/i)).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.getByText('Test Sweet')).toBeInTheDocument();
            expect(screen.getByText('$10.00')).toBeInTheDocument();
        });
    });
});
