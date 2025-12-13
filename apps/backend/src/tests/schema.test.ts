import { Client } from 'pg';
import fs from 'fs';
import path from 'path';

const TEST_DB_URL = process.env.PGTEST_URL || 'postgres://postgres:postgres@localhost:5432/sweetshop_test';

describe('Database Schema', () => {
    let client: Client;

    beforeAll(async () => {
        client = new Client({
            connectionString: TEST_DB_URL,
        });
        await client.connect();

        // Clean up before running migrations
        await client.query('DROP TABLE IF EXISTS purchases CASCADE');
        await client.query('DROP TABLE IF EXISTS sweets CASCADE');
        await client.query('DROP TABLE IF EXISTS users CASCADE');

        // Run migration
        const migrationPath = path.join(__dirname, '../db/migrations/001_create_schema.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');
        await client.query(sql);
    });

    afterAll(async () => {
        await client.end();
    });

    test('users table exists with correct columns', async () => {
        const res = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'users';
    `);

        const columns = res.rows.reduce((acc: any, row: any) => {
            acc[row.column_name] = row;
            return acc;
        }, {});

        expect(columns['id']).toBeDefined();
        expect(columns['email']).toBeDefined();
        expect(columns['password_hash']).toBeDefined();
        expect(columns['role']).toBeDefined();
        expect(columns['role'].is_nullable).toBe('NO');
    });

    test('sweets table exists with correct columns and constraints', async () => {
        const res = await client.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = 'sweets';
    `);

        const columns = res.rows.map((r: any) => r.column_name);
        expect(columns).toContain('id');
        expect(columns).toContain('name');
        expect(columns).toContain('price');
        expect(columns).toContain('quantity');

        // Test constraint: price cannot be negative
        await expect(client.query(`
      INSERT INTO sweets (name, price, quantity) VALUES ('Bad Sweet', -10, 10)
    `)).rejects.toThrow();
    });

    test('purchases table exists and enforces foreign keys', async () => {
        // Try to insert purchase with non-existent user
        await expect(client.query(`
      INSERT INTO purchases (user_id, sweet_id, quantity, unit_price, total_price)
      VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 1, 10, 10)
    `)).rejects.toThrow();
    });
});
