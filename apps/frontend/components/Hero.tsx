'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getUser } from '../lib/api';

export default function Hero() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const user = getUser();
        setIsLoggedIn(!!user);
    }, []);

    return (
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 text-white py-24 px-8 mb-16 shadow-2xl">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1514517604298-cf80e0fb7f5e?q=80&w=2070&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
            <div className="relative z-10 max-w-3xl mx-auto text-center animate-fade-in">
                <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                    Indulge in <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-300 to-white">Sweet Perfection</span>
                </h1>
                <p className="text-xl md:text-2xl text-primary-100 mb-10 font-light">
                    Handcrafted artisanal sweets made with love and premium ingredients. Delivered fresh to your doorstep.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <Link href="#sweets" className="bg-white text-primary-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-transform hover:scale-105 shadow-lg">
                        Shop Now
                    </Link>
                    {!isLoggedIn && (
                        <Link href="/register" className="bg-transparent border-2 border-white/30 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-transform hover:scale-105 backdrop-blur-sm">
                            Join Club
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
