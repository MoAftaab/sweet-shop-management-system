'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getUser, logout } from '../lib/api';
import { ShoppingCart, User, LogOut, Menu, X } from 'lucide-react';

import { useCart } from '../context/CartContext';

import CartModal from './CartModal';

export default function Navbar() {
    const [user, setUser] = useState<any>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const { cartCount } = useCart();

    useEffect(() => {
        setUser(getUser());
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass py-2' : 'bg-transparent py-4'}`}>
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <Link href="/" className="text-2xl font-display font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
                        SweetShop
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link href="/" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Home</Link>
                        <Link href="/#sweets" className="text-gray-600 hover:text-primary-600 font-medium transition-colors">Sweets</Link>

                        <div className="relative group cursor-pointer" onClick={() => setIsCartOpen(true)}>
                            <ShoppingCart className="text-gray-600 group-hover:text-primary-600 transition-colors" size={24} />
                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-secondary-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-bounce">
                                    {cartCount}
                                </span>
                            )}
                        </div>

                        {user ? (
                            <div className="flex items-center space-x-6">
                                {user.role === 'ADMIN' && (
                                    <Link href="/admin" className="text-primary-600 font-medium hover:text-primary-700">
                                        Dashboard
                                    </Link>
                                )}
                                <div className="flex items-center space-x-2 text-gray-700">
                                    <User size={18} />
                                    <span className="font-medium">{user.name}</span>
                                </div>
                                <button onClick={logout} className="text-gray-500 hover:text-red-500 transition-colors">
                                    <LogOut size={20} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link href="/login" className="text-gray-600 hover:text-primary-600 font-medium">Login</Link>
                                <Link href="/register" className="btn-primary py-2 px-4 text-sm">Get Started</Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button className="md:hidden text-gray-700" onClick={() => setIsOpen(!isOpen)}>
                        {isOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isOpen && (
                    <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg py-4 px-4 flex flex-col space-y-4 animate-slide-up">
                        <Link href="/" className="text-gray-700 font-medium">Home</Link>
                        <button onClick={() => { setIsCartOpen(true); setIsOpen(false); }} className="text-gray-700 font-medium text-left flex items-center gap-2">
                            Cart ({cartCount})
                        </button>
                        {user ? (
                            <>
                                {user.role === 'ADMIN' && <Link href="/admin" className="text-primary-600 font-medium">Dashboard</Link>}
                                <div className="text-gray-500">Signed in as {user.name}</div>
                                <button onClick={logout} className="text-red-500 font-medium text-left">Logout</button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="text-gray-700 font-medium">Login</Link>
                                <Link href="/register" className="text-primary-600 font-medium">Register</Link>
                            </>
                        )}
                    </div>
                )}
            </nav>
            <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
        </>
    );
}
