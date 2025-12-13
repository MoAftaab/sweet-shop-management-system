'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface Sweet {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image_url?: string;
    category?: string;
}

export default function SweetCard({ sweet }: { sweet: Sweet }) {
    const [quantity, setQuantity] = useState(1);
    const [stock, setStock] = useState(sweet.quantity);
    const { addToCart } = useCart();

    const handleIncrement = () => {
        if (quantity < stock) {
            setQuantity(q => q + 1);
        }
    };

    const handleDecrement = () => {
        if (quantity > 1) {
            setQuantity(q => q - 1);
        }
    };

    const handleAddToCart = () => {
        if (stock >= quantity) {
            addToCart({
                id: sweet.id,
                name: sweet.name,
                price: sweet.price,
                quantity: quantity,
                image_url: sweet.image_url
            });
            setStock(s => s - quantity);
            setQuantity(1);
        }
    };

    return (
        <div className="card group flex flex-col h-full">
            <div className="relative h-64 overflow-hidden shrink-0">
                {sweet.image_url ? (
                    <img src={sweet.image_url} alt={sweet.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                        No Image
                    </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Link href={`/sweets/${sweet.id}`} className="bg-white text-gray-900 px-6 py-2 rounded-full font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        View Details
                    </Link>
                </div>
            </div>

            <div className="p-6 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <p className="text-sm text-primary-600 font-medium mb-1">{sweet.category || 'General'}</p>
                        <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{sweet.name}</h3>
                    </div>
                    <span className="bg-gray-100 text-gray-900 px-3 py-1 rounded-full font-bold text-sm whitespace-nowrap">
                        ${sweet.price}
                    </span>
                </div>

                <div className="mt-auto pt-4 space-y-4">
                    <div className="flex justify-between items-center text-sm text-gray-500">
                        <span>Available: <span className={`font-medium ${stock < 5 ? 'text-red-500' : 'text-gray-700'}`}>{stock}</span></span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center border border-gray-200 rounded-lg">
                            <button
                                onClick={handleDecrement}
                                disabled={quantity <= 1}
                                className="p-2 hover:bg-gray-50 text-gray-600 disabled:opacity-50 transition-colors"
                            >
                                <Minus size={16} />
                            </button>
                            <span className="w-8 text-center font-medium text-gray-900">{quantity}</span>
                            <button
                                onClick={handleIncrement}
                                disabled={quantity >= stock}
                                className="p-2 hover:bg-gray-50 text-gray-600 disabled:opacity-50 transition-colors"
                            >
                                <Plus size={16} />
                            </button>
                        </div>

                        <button
                            onClick={handleAddToCart}
                            disabled={stock === 0}
                            className="btn-primary flex-1 flex items-center justify-center gap-2 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ShoppingBag size={18} />
                            {stock === 0 ? 'Out of Stock' : 'Add'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
