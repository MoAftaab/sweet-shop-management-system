import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const DB_URL = process.env.DB_URL;

const getClient = async () => {
    const client = new Client({ connectionString: DB_URL });
    await client.connect();
    return client;
};

export const createSweet = async (data: any) => {
    const client = await getClient();
    try {
        const { name, description, category, price, quantity, image_url, metadata } = data;
        const res = await client.query(
            `INSERT INTO sweets (name, description, category, price, quantity, image_url, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [name, description, category, price, quantity, image_url, metadata]
        );
        return res.rows[0];
    } finally {
        await client.end();
    }
};

export const getSweets = async (params: any) => {
    const client = await getClient();
    try {
        const { page = 1, limit = 10, q, category, minPrice, maxPrice } = params;
        const offset = (page - 1) * limit;

        let query = 'SELECT * FROM sweets WHERE 1=1';
        const values: any[] = [];
        let paramCount = 1;

        if (q) {
            query += ` AND lower(name) LIKE $${paramCount}`;
            values.push(`%${q.toLowerCase()}%`);
            paramCount++;
        }

        if (category) {
            query += ` AND category = $${paramCount}`;
            values.push(category);
            paramCount++;
        }

        if (minPrice) {
            query += ` AND price >= $${paramCount}`;
            values.push(minPrice);
            paramCount++;
        }

        if (maxPrice) {
            query += ` AND price <= $${paramCount}`;
            values.push(maxPrice);
            paramCount++;
        }

        // Count total
        const countRes = await client.query(`SELECT COUNT(*) FROM (${query}) as filtered`, values);
        const total = parseInt(countRes.rows[0].count);

        query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        values.push(limit, offset);

        const res = await client.query(query, values);

        return {
            data: res.rows,
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(total / limit)
        };
    } finally {
        await client.end();
    }
};

export const getSweetById = async (id: string) => {
    const client = await getClient();
    try {
        const res = await client.query('SELECT * FROM sweets WHERE id = $1', [id]);
        return res.rows[0];
    } finally {
        await client.end();
    }
};

export const updateSweet = async (id: string, data: any) => {
    const client = await getClient();
    try {
        const fields = Object.keys(data);
        if (fields.length === 0) return null;

        const setClause = fields.map((field, idx) => `${field} = $${idx + 2}`).join(', ');
        const values = [id, ...Object.values(data)];

        const res = await client.query(
            `UPDATE sweets SET ${setClause}, updated_at = now() WHERE id = $1 RETURNING *`,
            values
        );
        return res.rows[0];
    } finally {
        await client.end();
    }
};

export const deleteSweet = async (id: string) => {
    const client = await getClient();
    try {
        await client.query('DELETE FROM sweets WHERE id = $1', [id]);
    } finally {
        await client.end();
    }
};
