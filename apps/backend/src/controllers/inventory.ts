import { Request, Response } from 'express';
import * as inventoryService from '../services/inventory';
import { z } from 'zod';

const purchaseSchema = z.object({
    quantity: z.number().int().min(1),
});

const restockSchema = z.object({
    quantity: z.number().int().min(1),
});

export const purchase = async (req: any, res: Response) => {
    try {
        const { quantity } = purchaseSchema.parse(req.body);
        const sweet = await inventoryService.purchaseSweet(req.params.id, req.user.id, quantity);
        res.status(201).json(sweet);
    } catch (err: any) {
        if (err.message === 'Insufficient stock') {
            return res.status(409).json({ message: 'Insufficient stock' });
        }
        if (err.message === 'Sweet not found') {
            return res.status(404).json({ message: 'Sweet not found' });
        }
        if (err instanceof z.ZodError) {
            return res.status(400).json({ errors: err.errors });
        }
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const restock = async (req: Request, res: Response) => {
    try {
        const { quantity } = restockSchema.parse(req.body);
        const sweet = await inventoryService.restockSweet(req.params.id, quantity);
        if (!sweet) return res.sendStatus(404);
        res.json(sweet);
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ errors: err.errors });
        }
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};
