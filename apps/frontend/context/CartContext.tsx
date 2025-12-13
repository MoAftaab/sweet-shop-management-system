'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getCart, addToCart as apiAddToCart, removeFromCart as apiRemoveFromCart, updateCartItem as apiUpdateCartItem, getUser } from '../lib/api';

interface CartItem {
    id: string;
    sweet_id: string;
    name: string;
    price: number;
    quantity: number;
    image_url?: string;
}

interface CartContextType {
    items: CartItem[];
    addToCart: (item: any) => Promise<void>;
    removeFromCart: (id: string) => Promise<void>;
    updateQuantity: (id: string, quantity: number) => Promise<void>;
    clearCart: () => void;
    cartCount: number;
    totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const u = getUser();
        setUser(u);
        if (u) {
            fetchCart();
        } else {
            // Fallback to local storage for guest (optional, or just empty)
            const savedCart = localStorage.getItem('cart');
            if (savedCart) setItems(JSON.parse(savedCart));
        }
    }, []);

    const fetchCart = async () => {
        try {
            const cartItems = await getCart();
            setItems(cartItems);
        } catch (error) {
            console.error('Failed to fetch cart', error);
        }
    };

    const addToCart = async (newItem: any) => {
        if (user) {
            try {
                // Optimistic update
                const tempId = newItem.id;
                setItems(prev => {
                    const existing = prev.find(item => item.sweet_id === newItem.id);
                    if (existing) {
                        return prev.map(item => item.sweet_id === newItem.id ? { ...item, quantity: item.quantity + newItem.quantity } : item);
                    }
                    return [...prev, { ...newItem, sweet_id: newItem.id }];
                });

                await apiAddToCart(newItem.id, newItem.quantity);
                await fetchCart(); // Sync with server
            } catch (error) {
                console.error('Failed to add to cart', error);
                await fetchCart(); // Revert on error
                alert('Failed to add to cart. Insufficient stock?');
            }
        } else {
            // Local storage fallback
            setItems(prev => {
                const existing = prev.find(item => item.sweet_id === newItem.id);
                let newItems;
                if (existing) {
                    newItems = prev.map(item => item.sweet_id === newItem.id ? { ...item, quantity: item.quantity + newItem.quantity } : item);
                } else {
                    newItems = [...prev, { ...newItem, sweet_id: newItem.id }];
                }
                localStorage.setItem('cart', JSON.stringify(newItems));
                return newItems;
            });
        }
    };

    const removeFromCart = async (sweetId: string) => {
        if (user) {
            try {
                setItems(prev => prev.filter(item => item.sweet_id !== sweetId));
                await apiRemoveFromCart(sweetId);
                await fetchCart();
            } catch (error) {
                console.error('Failed to remove from cart', error);
                await fetchCart();
            }
        } else {
            setItems(prev => {
                const newItems = prev.filter(item => item.sweet_id !== sweetId);
                localStorage.setItem('cart', JSON.stringify(newItems));
                return newItems;
            });
        }
    };

    const updateQuantity = async (sweetId: string, quantity: number) => {
        if (quantity < 1) return;

        if (user) {
            try {
                setItems(prev => prev.map(item => item.sweet_id === sweetId ? { ...item, quantity } : item));
                await apiUpdateCartItem(sweetId, quantity);
                await fetchCart();
            } catch (error) {
                console.error('Failed to update cart', error);
                await fetchCart();
            }
        } else {
            setItems(prev => {
                const newItems = prev.map(item => item.sweet_id === sweetId ? { ...item, quantity } : item);
                localStorage.setItem('cart', JSON.stringify(newItems));
                return newItems;
            });
        }
    };

    const clearCart = () => {
        setItems([]);
        localStorage.removeItem('cart');
    };

    const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, totalAmount }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
