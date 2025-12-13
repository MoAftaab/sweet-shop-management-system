import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const DB_URL = process.env.DB_URL;

const getClient = async () => {
    const client = new Client({ connectionString: DB_URL });
    await client.connect();
    return client;
};

export const purchaseSweet = async (sweetId: string, userId: string, quantity: number) => {
    const client = await getClient();
    try {
        await client.query('BEGIN');

        // Lock the row
        const sweetRes = await client.query('SELECT * FROM sweets WHERE id = $1 FOR UPDATE', [sweetId]);
        const sweet = sweetRes.rows[0];

        if (!sweet) {
            await client.query('ROLLBACK');
            throw new Error('Sweet not found');
        }

        if (sweet.quantity < quantity) {
            await client.query('ROLLBACK');
            throw new Error('Insufficient stock');
        }

        // Update quantity
        const newQuantity = sweet.quantity - quantity;
        await client.query('UPDATE sweets SET quantity = $1, updated_at = now() WHERE id = $2', [newQuantity, sweetId]);

        // Record purchase
        const unitPrice = sweet.price;
        const totalPrice = unitPrice * quantity;

        await client.query(
            `INSERT INTO purchases (user_id, sweet_id, quantity, unit_price, total_price)
       VALUES ($1, $2, $3, $4, $5)`,
            [userId, sweetId, quantity, unitPrice, totalPrice]
        );

        await client.query('COMMIT');
        return { ...sweet, quantity: newQuantity };
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        await client.end();
    }
};

export const restockSweet = async (sweetId: string, quantity: number) => {
    const client = await getClient();
    try {
        const res = await client.query(
            'UPDATE sweets SET quantity = quantity + $1, updated_at = now() WHERE id = $2 RETURNING *',
            [quantity, sweetId]
        );
        return res.rows[0];
    } finally {
        await client.end();
    }
};
