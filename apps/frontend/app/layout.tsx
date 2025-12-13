import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import Navbar from '../components/Navbar';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata: Metadata = {
    title: 'Sweet Shop | Premium Sweets',
    description: 'Experience the finest sweets in town',
};

import { CartProvider } from '../context/CartContext';

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={`${inter.variable} ${outfit.variable} font-sans bg-gray-50`}>
                <CartProvider>
                    <Navbar />
                    <main className="min-h-screen pt-20 pb-10 px-4 container mx-auto">
                        {children}
                    </main>
                </CartProvider>
            </body>
        </html>
    );
}
