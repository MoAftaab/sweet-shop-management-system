import { Request, Response } from 'express';
import * as authService from '../services/auth';
import { z } from 'zod';

const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().optional(),
    role: z.enum(['USER', 'ADMIN']).optional(),
    adminSecret: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, name, role, adminSecret } = registerSchema.parse(req.body);

        if (role === 'ADMIN') {
            if (adminSecret !== 'admin123') {
                return res.status(403).json({ message: 'Invalid admin secret' });
            }
        }

        const user = await authService.registerUser(email, password, name, role);
        res.status(201).json({ user });
    } catch (err: any) {
        if (err.code === '23505') { // Unique violation
            return res.status(400).json({ message: 'Email already exists' });
        }
        if (err instanceof z.ZodError) {
            return res.status(400).json({ errors: err.errors });
        }
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = loginSchema.parse(req.body);
        const result = await authService.loginUser(email, password);

        if (!result) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        res.json(result);
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ errors: err.errors });
        }
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const me = async (req: any, res: Response) => {
    try {
        const user = await authService.getUserById(req.user.id);
        if (!user) return res.sendStatus(404);
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};
