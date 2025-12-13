import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

// Helper to get a fresh client - in a real app use a pool
const getClient = async () => {
    const client = await pool.connect();
    return client;
};

export const registerUser = async (email: string, password: string, name?: string, role: string = 'USER') => {
    const client = await getClient();
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const res = await client.query(
            'INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, name, role, created_at',
            [email, hashedPassword, name, role]
        );
        return res.rows[0];
    } finally {
        client.release();
    }
};

export const loginUser = async (email: string, password: string) => {
    const client = await getClient();
    try {
        const res = await client.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = res.rows[0];

        if (!user) return null;

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return null;

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        const { password_hash, ...userWithoutPassword } = user;
        return { token, user: userWithoutPassword };
    } finally {
        client.release();
    }
};

export const getUserById = async (id: string) => {
    const client = await getClient();
    try {
        const res = await client.query('SELECT id, email, name, role, created_at FROM users WHERE id = $1', [id]);
        return res.rows[0];
    } finally {
        client.release();
    }
};
