'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSweet, uploadImage } from '../../../lib/api';
import { Upload } from 'lucide-react';

export default function CreateSweet() {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const sweet = await createSweet({
                name,
                price: parseFloat(price),
                quantity: parseInt(quantity),
                category,
                description
            });

            if (file) {
                await uploadImage(sweet.id, file);
            }

            router.push('/admin');
        } catch (err) {
            alert('Failed to create sweet');
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="card p-8">
                <h1 className="text-2xl font-bold mb-6 text-gray-900">Add New Sweet</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-700">Name</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" placeholder="Product Name" required />
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-700">Category</label>
                            <input type="text" value={category} onChange={e => setCategory(e.target.value)} className="input-field" placeholder="e.g. Chocolate" />
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-700">Price ($)</label>
                            <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="input-field" placeholder="0.00" required />
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-700">Quantity</label>
                            <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} className="input-field" placeholder="0" required />
                        </div>
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Description</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} className="input-field h-32 resize-none" placeholder="Describe your sweet..." />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-700">Product Image</label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors cursor-pointer relative">
                            <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="image" />
                            <div className="flex flex-col items-center text-gray-500">
                                <Upload size={32} className="mb-2" />
                                <span className="text-sm font-medium">{file ? file.name : 'Click to upload image'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={() => router.back()} className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors">Cancel</button>
                        <button type="submit" className="btn-primary">Create Product</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
