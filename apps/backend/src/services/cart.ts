import pool from '../db';

interface CartItem {
    id: string;
    sweet_id: string;
    quantity: number;
    name: string;
    price: number;
    image_url?: string;
}

export const getCart = async (userId: string): Promise<CartItem[]> => {
    const res = await pool.query(
        `SELECT ci.id, ci.sweet_id, ci.quantity, s.name, s.price, s.image_url 
         FROM cart_items ci
         JOIN carts c ON c.id = ci.cart_id
         JOIN sweets s ON s.id = ci.sweet_id
         WHERE c.user_id = $1`,
        [userId]
    );
    return res.rows;
};

export const addToCart = async (userId: string, sweetId: string, quantity: number) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Get or create cart
        let cartRes = await client.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
        let cartId;
        if (cartRes.rows.length === 0) {
            cartRes = await client.query('INSERT INTO carts (user_id) VALUES ($1) RETURNING id', [userId]);
        }
        cartId = cartRes.rows[0].id;

        // 2. Check stock
        const sweetRes = await client.query('SELECT quantity FROM sweets WHERE id = $1 FOR UPDATE', [sweetId]);
        if (sweetRes.rows.length === 0) throw new Error('Sweet not found');
        if (sweetRes.rows[0].quantity < quantity) throw new Error('Insufficient stock');

        // 3. Update stock
        await client.query('UPDATE sweets SET quantity = quantity - $1 WHERE id = $2', [quantity, sweetId]);

        // 4. Add/Update cart item
        const itemRes = await client.query(
            'SELECT quantity FROM cart_items WHERE cart_id = $1 AND sweet_id = $2',
            [cartId, sweetId]
        );

        if (itemRes.rows.length > 0) {
            await client.query(
                'UPDATE cart_items SET quantity = quantity + $1 WHERE cart_id = $2 AND sweet_id = $3',
                [quantity, cartId, sweetId]
            );
        } else {
            await client.query(
                'INSERT INTO cart_items (cart_id, sweet_id, quantity) VALUES ($1, $2, $3)',
                [cartId, sweetId, quantity]
            );
        }

        await client.query('COMMIT');
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    } finally {
        client.release();
    }
};

export const removeFromCart = async (userId: string, sweetId: string) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const cartRes = await client.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
        if (cartRes.rows.length === 0) throw new Error('Cart not found');
        const cartId = cartRes.rows[0].id;

        const itemRes = await client.query(
            'SELECT quantity FROM cart_items WHERE cart_id = $1 AND sweet_id = $2',
            [cartId, sweetId]
        );

        if (itemRes.rows.length === 0) throw new Error('Item not in cart');
        const quantity = itemRes.rows[0].quantity;

        // Restore stock
        await client.query('UPDATE sweets SET quantity = quantity + $1 WHERE id = $2', [quantity, sweetId]);

        // Remove item
        await client.query('DELETE FROM cart_items WHERE cart_id = $1 AND sweet_id = $2', [cartId, sweetId]);

        await client.query('COMMIT');
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    } finally {
        client.release();
    }
};

export const updateCartItemQuantity = async (userId: string, sweetId: string, newQuantity: number) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const cartRes = await client.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
        if (cartRes.rows.length === 0) throw new Error('Cart not found');
        const cartId = cartRes.rows[0].id;

        const itemRes = await client.query(
            'SELECT quantity FROM cart_items WHERE cart_id = $1 AND sweet_id = $2',
            [cartId, sweetId]
        );

        if (itemRes.rows.length === 0) throw new Error('Item not in cart');
        const currentQuantity = itemRes.rows[0].quantity;
        const diff = newQuantity - currentQuantity;

        if (diff === 0) {
            await client.query('COMMIT');
            return;
        }

        // Check stock if increasing
        if (diff > 0) {
            const sweetRes = await client.query('SELECT quantity FROM sweets WHERE id = $1 FOR UPDATE', [sweetId]);
            if (sweetRes.rows.length === 0) throw new Error('Sweet not found');
            if (sweetRes.rows[0].quantity < diff) throw new Error('Insufficient stock');
        }

        // Update stock (diff > 0 means we take more from stock, so we subtract diff)
        // (diff < 0 means we return to stock, so we subtract negative diff = add)
        await client.query('UPDATE sweets SET quantity = quantity - $1 WHERE id = $2', [diff, sweetId]);

        // Update cart item
        await client.query(
            'UPDATE cart_items SET quantity = $1 WHERE cart_id = $2 AND sweet_id = $3',
            [newQuantity, cartId, sweetId]
        );

        await client.query('COMMIT');
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    } finally {
        client.release();
    }
};
