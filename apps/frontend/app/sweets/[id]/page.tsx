'use client';

import { useEffect, useState } from 'react';
import { getSweet, purchaseSweet, getUser } from '../../../lib/api';

export default function SweetDetail({ params }: { params: { id: string } }) {
    const [sweet, setSweet] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [user, setUser] = useState<any>(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        setUser(getUser());
        getSweet(params.id).then(data => {
            setSweet(data);
            setLoading(false);
        });
    }, [params.id]);

    const handlePurchase = async () => {
        try {
            const updatedSweet = await purchaseSweet(sweet.id, quantity);
            setSweet(updatedSweet);
            setMessage('Purchase successful!');
        } catch (err: any) {
            setMessage('Purchase failed: ' + (err.response?.data?.message || err.message));
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!sweet) return <div>Sweet not found</div>;

    return (
        <div className="max-w-2xl mx-auto mt-10">
            {sweet.image_url && (
                <img src={sweet.image_url} alt={sweet.name} className="w-full h-64 object-cover mb-4 rounded" />
            )}
            <h1 className="text-3xl font-bold">{sweet.name}</h1>
            <p className="text-gray-600 text-xl mt-2">${sweet.price}</p>
            <p className="mt-4">{sweet.description}</p>
            <p className="mt-2 text-sm text-gray-500">Category: {sweet.category}</p>
            <p className="mt-2 text-sm text-gray-500">Stock: {sweet.quantity}</p>

            {user && (
                <div className="mt-6 border p-4 rounded">
                    <h3 className="text-lg font-bold mb-2">Purchase</h3>
                    {message && <p className="mb-2 text-blue-600">{message}</p>}
                    <div className="flex items-center space-x-2">
                        <label htmlFor="quantity">Quantity:</label>
                        <input
                            id="quantity"
                            type="number"
                            min="1"
                            max={sweet.quantity}
                            value={quantity}
                            onChange={e => setQuantity(parseInt(e.target.value))}
                            className="border p-1 w-20"
                        />
                        <button
                            onClick={handlePurchase}
                            disabled={sweet.quantity <= 0}
                            className="bg-green-500 text-white px-4 py-1 rounded disabled:bg-gray-400"
                        >
                            Purchase
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
