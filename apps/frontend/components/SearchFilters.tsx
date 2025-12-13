'use client';

import { useState, useEffect } from 'react';
import { Search, Tag, DollarSign, X } from 'lucide-react';

interface Props {
    onSearch: (params: any) => void;
}

export default function SearchFilters({ onSearch }: Props) {
    const [q, setQ] = useState('');
    const [category, setCategory] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            onSearch({ q, category, minPrice, maxPrice });
        }, 2000); // 3 second debounce

        return () => clearTimeout(timer);
    }, [q, category, minPrice, maxPrice, onSearch]);

    const clearFilters = () => {
        setQ('');
        setCategory('');
        setMinPrice('');
        setMaxPrice('');
    };

    const hasFilters = q || category || minPrice || maxPrice;

    return (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 animate-fade-in">
            <div className="flex flex-col md:flex-row gap-4 items-center">

                {/* Search Input */}
                <div className="relative flex-1 w-full">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search sweets..."
                        value={q}
                        onChange={e => setQ(e.target.value)}
                        className="pl-10 w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary-500 focus:border-primary-500 block p-3 transition-all hover:bg-white"
                    />
                </div>

                {/* Category Input */}
                <div className="relative w-full md:w-48">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Tag className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Category"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        className="pl-9 w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary-500 focus:border-primary-500 block p-3 transition-all hover:bg-white"
                    />
                </div>

                {/* Price Range */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="relative w-full md:w-28">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign className="h-3 w-3 text-gray-400" />
                        </div>
                        <input
                            type="number"
                            placeholder="Min"
                            value={minPrice}
                            onChange={e => setMinPrice(e.target.value)}
                            className="pl-8 w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary-500 focus:border-primary-500 block p-3 transition-all hover:bg-white"
                        />
                    </div>
                    <span className="text-gray-400">-</span>
                    <div className="relative w-full md:w-28">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign className="h-3 w-3 text-gray-400" />
                        </div>
                        <input
                            type="number"
                            placeholder="Max"
                            value={maxPrice}
                            onChange={e => setMaxPrice(e.target.value)}
                            className="pl-8 w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary-500 focus:border-primary-500 block p-3 transition-all hover:bg-white"
                        />
                    </div>
                </div>

                {/* Clear Button */}
                {hasFilters && (
                    <button
                        onClick={clearFilters}
                        className="p-3 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                        title="Clear filters"
                    >
                        <X size={20} />
                    </button>
                )}
            </div>
        </div>
    );
}
