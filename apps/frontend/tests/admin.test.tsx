import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CreateSweet from '../app/admin/create/page';
import '@testing-library/jest-dom';

// Mock useRouter
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
    }),
}));

// Mock API
jest.mock('../lib/api', () => ({
    createSweet: jest.fn(),
    uploadImage: jest.fn(),
}));

import { createSweet, uploadImage } from '../lib/api';

describe('Admin Create Sweet', () => {
    it('submits form and uploads image', async () => {
        (createSweet as jest.Mock).mockResolvedValue({ id: '1' });

        render(<CreateSweet />);

        fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'New Sweet' } });
        fireEvent.change(screen.getByPlaceholderText('Price'), { target: { value: '10' } });
        fireEvent.change(screen.getByPlaceholderText('Quantity'), { target: { value: '100' } });

        const file = new File(['(⌐□_□)'], 'chucknorris.png', { type: 'image/png' });
        const fileInput = screen.getByLabelText(/image/i);
        fireEvent.change(fileInput, { target: { files: [file] } });

        fireEvent.click(screen.getByRole('button', { name: /create/i }));

        await waitFor(() => {
            expect(createSweet).toHaveBeenCalled();
            expect(uploadImage).toHaveBeenCalled();
        });
    });
});
