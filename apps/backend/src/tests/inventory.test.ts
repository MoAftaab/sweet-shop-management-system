import request from 'supertest';
import app from '../app';
import { Client } from 'pg';

const TEST_DB_URL = process.env.PGTEST_URL || 'postgres://postgres:postgres@localhost:5432/sweetshop_test';

describe('Inventory API', () => {
    let client: Client;
    let adminToken: string;
    let userToken: string;
    let sweetId: string;

    beforeAll(async () => {
        client = new Client({ connectionString: TEST_DB_URL });
        await client.connect();
        await client.query('DELETE FROM purchases');
        await client.query('DELETE FROM sweets');
        await client.query('DELETE FROM users');

        // Create Admin
        await request(app).post('/api/auth/register').send({
            email: 'admin@example.com', password: 'password', name: 'Admin'
        });
        await client.query("UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com'");
        const adminLogin = await request(app).post('/api/auth/login').send({
            email: 'admin@example.com', password: 'password'
        });
        adminToken = adminLogin.body.token;

        // Create User
        await request(app).post('/api/auth/register').send({
            email: 'user@example.com', password: 'password', name: 'User'
        });
        const userLogin = await request(app).post('/api/auth/login').send({
            email: 'user@example.com', password: 'password'
        });
        userToken = userLogin.body.token;

        // Create Sweet
        const sweetRes = await request(app).post('/api/sweets').set('Authorization', `Bearer ${adminToken}`).send({
            name: 'Test Sweet', price: 10, quantity: 10
        });
        sweetId = sweetRes.body.id;
    });

    afterAll(async () => {
        await client.end();
    });

    describe('POST /api/sweets/:id/purchase', () => {
        it('should allow user to purchase sweet', async () => {
            const res = await request(app)
                .post(`/api/sweets/${sweetId}/purchase`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({ quantity: 2 });

            expect(res.status).toBe(201);
            expect(res.body.quantity).toBe(8); // 10 - 2
        });

        it('should fail if insufficient stock', async () => {
            const res = await request(app)
                .post(`/api/sweets/${sweetId}/purchase`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({ quantity: 100 });

            expect(res.status).toBe(409);
        });
    });

    describe('POST /api/sweets/:id/restock', () => {
        it('should allow admin to restock', async () => {
            const res = await request(app)
                .post(`/api/sweets/${sweetId}/restock`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ quantity: 5 });

            expect(res.status).toBe(200);
            expect(res.body.quantity).toBe(13); // 8 + 5
        });

        it('should deny non-admin', async () => {
            const res = await request(app)
                .post(`/api/sweets/${sweetId}/restock`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({ quantity: 5 });

            expect(res.status).toBe(403);
        });
    });
});
