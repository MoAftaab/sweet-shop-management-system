'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { register } from '../../lib/api';
import Link from 'next/link';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const [adminSecret, setAdminSecret] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await register(email, password, name, isAdmin ? 'ADMIN' : 'USER', adminSecret);
            router.push('/login');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20">
            <div className="card p-8 glass">
                <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Create Account</h1>
                {error && <p className="bg-red-50 text-red-500 p-3 rounded mb-4 text-sm">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="input-field"
                            placeholder="Your Name"
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="input-field"
                            placeholder="email@example.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="input-field"
                            placeholder="Create a password"
                            required
                        />
                    </div>

                    <div className="flex items-center space-x-2 mt-4">
                        <input
                            type="checkbox"
                            id="admin"
                            checked={isAdmin}
                            onChange={e => setIsAdmin(e.target.checked)}
                            className="rounded text-primary-600 focus:ring-primary-500"
                        />
                        <label htmlFor="admin" className="text-sm text-gray-700">Register as Admin</label>
                    </div>

                    {isAdmin && (
                        <div className="animate-fade-in">
                            <label className="block mb-2 text-sm font-medium text-gray-700">Admin Secret</label>
                            <input
                                type="password"
                                value={adminSecret}
                                onChange={e => setAdminSecret(e.target.value)}
                                className="input-field"
                                placeholder="Enter admin secret"
                                required
                            />
                        </div>
                    )}

                    <button type="submit" className="w-full btn-primary py-3 text-lg mt-6">
                        Register
                    </button>
                </form>
                <p className="mt-6 text-center text-gray-600">
                    Already have an account? <Link href="/login" className="text-primary-600 font-medium hover:underline">Login</Link>
                </p>
            </div>
        </div>
    );
}
