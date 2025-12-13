'use client';

import { useEffect, useState } from 'react';
import { getSweets, deleteSweet, getUser } from '../../lib/api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
    const [sweets, setSweets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const user = getUser();
        if (!user || user.role !== 'ADMIN') {
            router.push('/');
            return;
        }

        getSweets().then(res => {
            setSweets(res.data);
            setLoading(false);
        });
    }, [router]);

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this sweet?')) {
            await deleteSweet(id);
            setSweets(sweets.filter(s => s.id !== id));
        }
    };

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div></div>;

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">Manage your inventory and products</p>
                </div>
                <Link href="/admin/create" className="btn-primary flex items-center gap-2">
                    <Plus size={20} />
                    Add New Sweet
                </Link>
            </div>

            <div className="card overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="p-4 font-semibold text-gray-600">Product</th>
                            <th className="p-4 font-semibold text-gray-600">Price</th>
                            <th className="p-4 font-semibold text-gray-600">Stock</th>
                            <th className="p-4 font-semibold text-gray-600">Category</th>
                            <th className="p-4 font-semibold text-gray-600 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {sweets.map(sweet => (
                            <tr key={sweet.id} className="hover:bg-gray-50 transition-colors">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        {sweet.image_url ? (
                                            <img src={sweet.image_url} alt={sweet.name} className="w-10 h-10 rounded-full object-cover" />
                                        ) : (
                                            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">No Img</div>
                                        )}
                                        <span className="font-medium text-gray-900">{sweet.name}</span>
                                    </div>
                                </td>
                                <td className="p-4 text-gray-600">${sweet.price}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${sweet.quantity > 10 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {sweet.quantity}
                                    </span>
                                </td>
                                <td className="p-4 text-gray-600">{sweet.category || '-'}</td>
                                <td className="p-4 text-right space-x-2">
                                    <Link href={`/admin/edit/${sweet.id}`} className="inline-block p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors">
                                        <Edit size={18} />
                                    </Link>
                                    <button onClick={() => handleDelete(sweet.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors">
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
