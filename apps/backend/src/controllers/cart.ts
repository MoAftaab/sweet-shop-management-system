import { Request, Response } from 'express';
import * as cartService from '../services/cart';
import { z } from 'zod';

const addToCartSchema = z.object({
    sweetId: z.string().uuid(),
    quantity: z.number().int().positive(),
});

export const getCart = async (req: any, res: Response) => {
    try {
        const cart = await cartService.getCart(req.user.id);
        res.json(cart);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const addToCart = async (req: any, res: Response) => {
    try {
        const { sweetId, quantity } = addToCartSchema.parse(req.body);
        await cartService.addToCart(req.user.id, sweetId, quantity);
        res.sendStatus(200);
    } catch (err: any) {
        if (err.message === 'Insufficient stock') {
            return res.status(400).json({ message: 'Insufficient stock' });
        }
        if (err instanceof z.ZodError) {
            return res.status(400).json({ errors: err.errors });
        }
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateCartItem = async (req: any, res: Response) => {
    try {
        const { sweetId, quantity } = addToCartSchema.parse(req.body);
        await cartService.updateCartItemQuantity(req.user.id, sweetId, quantity);
        res.sendStatus(200);
    } catch (err: any) {
        if (err.message === 'Insufficient stock') {
            return res.status(400).json({ message: 'Insufficient stock' });
        }
        if (err instanceof z.ZodError) {
            return res.status(400).json({ errors: err.errors });
        }
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const removeFromCart = async (req: any, res: Response) => {
    try {
        const { sweetId } = req.params;
        await cartService.removeFromCart(req.user.id, sweetId);
        res.sendStatus(200);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};
