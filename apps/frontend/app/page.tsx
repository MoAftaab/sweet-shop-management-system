'use client';

import { useEffect, useState, useCallback } from 'react';
import { getSweets } from '../lib/api';
import Link from 'next/link';
import SearchFilters from '../components/SearchFilters';
import Pagination from '../components/Pagination';
import Hero from '../components/Hero';
import SweetCard from '../components/SweetCard';
import { ShoppingBag } from 'lucide-react';

export default function Home() {
    const [sweets, setSweets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [params, setParams] = useState({ page: 1, limit: 9 });
    const [totalPages, setTotalPages] = useState(1);

    const fetchSweets = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getSweets(params);
            setSweets(res.data);
            setTotalPages(res.totalPages);
        } catch (error) {
            console.error("Failed to fetch sweets", error);
        } finally {
            setLoading(false);
        }
    }, [params]);

    useEffect(() => {
        fetchSweets();
    }, [fetchSweets]);

    const handleSearch = useCallback((newParams: any) => {
        setParams(prev => ({ ...prev, ...newParams, page: 1 }));
    }, []);

    const handlePageChange = useCallback((page: number) => {
        setParams(prev => ({ ...prev, page }));
    }, []);

    return (
        <div>
            <Hero />

            <div id="sweets" className="mb-12">
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">Our Collection</h2>
                        <p className="text-gray-500 mt-1">Discover our finest selection of treats</p>
                    </div>
                    <SearchFilters onSearch={handleSearch} />
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {sweets.map((sweet) => (
                                <SweetCard key={sweet.id} sweet={sweet} />
                            ))}
                        </div>
                        <Pagination page={params.page} totalPages={totalPages} onPageChange={handlePageChange} />
                    </>
                )}
            </div>
        </div>
    );
}
