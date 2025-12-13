import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SweetDetail from '../app/sweets/[id]/page';
import '@testing-library/jest-dom';

// Mock API
jest.mock('../lib/api', () => ({
    getSweet: jest.fn(),
    purchaseSweet: jest.fn(),
    getUser: jest.fn(),
}));

import { getSweet, purchaseSweet, getUser } from '../lib/api';

describe('Purchase Flow', () => {
    it('allows user to purchase sweet', async () => {
        (getSweet as jest.Mock).mockResolvedValue({
            id: '1', name: 'Test Sweet', price: 10, quantity: 10
        });
        (getUser as jest.Mock).mockReturnValue({ id: '1', name: 'User' });
        (purchaseSweet as jest.Mock).mockResolvedValue({ quantity: 9 });

        render(<SweetDetail params={{ id: '1' }} />);

        await waitFor(() => {
            expect(screen.getByText('Test Sweet')).toBeInTheDocument();
        });

        const quantityInput = screen.getByLabelText(/quantity/i);
        fireEvent.change(quantityInput, { target: { value: '1' } });

        const buyBtn = screen.getByRole('button', { name: /purchase/i });
        fireEvent.click(buyBtn);

        await waitFor(() => {
            expect(purchaseSweet).toHaveBeenCalledWith('1', 1);
            expect(screen.getByText(/stock: 9/i)).toBeInTheDocument();
        });
    });
});
