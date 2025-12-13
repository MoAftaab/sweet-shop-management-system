import axios from 'axios';

const API_URL = 'https://sweet-shop-management-system-ovkb.onrender.com';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const login = async (email: string, password: string) => {
    const res = await api.post('/api/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    return res.data;
};

export const register = async (email: string, password: string, name: string, role?: string, adminSecret?: string) => {
    const res = await api.post('/api/auth/register', { email, password, name, role, adminSecret });
    return res.data;
};

export const getSweets = async (params?: any) => {
    const res = await api.get('/api/sweets', { params });
    return res.data;
};

export const getSweet = async (id: string) => {
    const res = await api.get(`/api/sweets/${id}`);
    return res.data;
};

export const purchaseSweet = async (id: string, quantity: number) => {
    const res = await api.post(`/api/sweets/${id}/purchase`, { quantity });
    return res.data;
};

export const createSweet = async (data: any) => {
    const res = await api.post('/api/sweets', data);
    return res.data;
};

export const updateSweet = async (id: string, data: any) => {
    const res = await api.put(`/api/sweets/${id}`, data);
    return res.data;
};

export const deleteSweet = async (id: string) => {
    await api.delete(`/api/sweets/${id}`);
};

export const uploadImage = async (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post(`/api/sweets/${id}/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
};

// Cart API
export const getCart = async () => {
    const res = await api.get('/api/cart');
    return res.data;
};

export const addToCart = async (sweetId: string, quantity: number) => {
    await api.post('/api/cart', { sweetId, quantity });
};

export const updateCartItem = async (sweetId: string, quantity: number) => {
    await api.put('/api/cart', { sweetId, quantity });
};

export const removeFromCart = async (sweetId: string) => {
    await api.delete(`/api/cart/${sweetId}`);
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
};

export const getUser = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
};

export default api;
