import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from '../app/login/page';
import Register from '../app/register/page';
import '@testing-library/jest-dom';

// Mock useRouter
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
    }),
}));

// Mock API
jest.mock('../lib/api', () => ({
    login: jest.fn(),
    register: jest.fn(),
}));

import { login, register } from '../lib/api';

describe('Auth Pages', () => {
    describe('Login', () => {
        it('renders login form', () => {
            render(<Login />);
            expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
            expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
        });

        it('submits form with credentials', async () => {
            (login as jest.Mock).mockResolvedValue({ token: 'fake-token', user: { id: '1' } });
            render(<Login />);

            fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
            fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password' } });
            fireEvent.click(screen.getByRole('button', { name: /login/i }));

            await waitFor(() => {
                expect(login).toHaveBeenCalledWith('test@example.com', 'password');
            });
        });
    });

    describe('Register', () => {
        it('renders register form', () => {
            render(<Register />);
            expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
            expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
            expect(screen.getByPlaceholderText('Name')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument();
        });

        it('submits form with details', async () => {
            (register as jest.Mock).mockResolvedValue({ user: { id: '1' } });
            render(<Register />);

            fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'new@example.com' } });
            fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password' } });
            fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'New User' } });
            fireEvent.click(screen.getByRole('button', { name: /register/i }));

            await waitFor(() => {
                expect(register).toHaveBeenCalledWith('new@example.com', 'password', 'New User');
            });
        });
    });
});
