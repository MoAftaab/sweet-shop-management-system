import { Request, Response } from 'express';
import * as sweetsService from '../services/sweets';
import { z } from 'zod';

const sweetSchema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    category: z.string().optional(),
    price: z.number().min(0),
    quantity: z.number().int().min(0),
    image_url: z.string().url().optional(),
    metadata: z.any().optional(),
});

const updateSweetSchema = sweetSchema.partial();

export const create = async (req: Request, res: Response) => {
    try {
        const data = sweetSchema.parse(req.body);
        const sweet = await sweetsService.createSweet(data);
        res.status(201).json(sweet);
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ errors: err.errors });
        }
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const list = async (req: Request, res: Response) => {
    try {
        const result = await sweetsService.getSweets(req.query);
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const get = async (req: Request, res: Response) => {
    try {
        const sweet = await sweetsService.getSweetById(req.params.id);
        if (!sweet) return res.sendStatus(404);
        res.json(sweet);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const update = async (req: Request, res: Response) => {
    try {
        const data = updateSweetSchema.parse(req.body);
        const sweet = await sweetsService.updateSweet(req.params.id, data);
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

export const remove = async (req: Request, res: Response) => {
    try {
        await sweetsService.deleteSweet(req.params.id);
        res.sendStatus(204);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const uploadImage = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Dynamic import to avoid circular dependency issues if any, though not expected here
        const { uploadToCloudinary } = await import('../services/cloudinary');
        const imageUrl = await uploadToCloudinary(req.file.buffer);

        const sweet = await sweetsService.updateSweet(req.params.id, { image_url: imageUrl });
        if (!sweet) return res.sendStatus(404);

        res.json(sweet);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
};
