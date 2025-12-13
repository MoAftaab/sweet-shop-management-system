import request from 'supertest';
import app from '../app';
import { Client } from 'pg';

const TEST_DB_URL = process.env.PGTEST_URL || 'postgres://postgres:postgres@localhost:5432/sweetshop_test';

describe('Sweets API', () => {
    let client: Client;
    let adminToken: string;
    let userToken: string;

    beforeAll(async () => {
        client = new Client({ connectionString: TEST_DB_URL });
        await client.connect();
        await client.query('DELETE FROM purchases');
        await client.query('DELETE FROM sweets');
        await client.query('DELETE FROM users');

        // Create Admin
        const adminRes = await request(app).post('/api/auth/register').send({
            email: 'admin@example.com', password: 'password', name: 'Admin'
        });
        // Manually promote to admin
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
    });

    afterAll(async () => {
        await client.end();
    });

    describe('POST /api/sweets', () => {
        it('should allow admin to create sweet', async () => {
            const res = await request(app)
                .post('/api/sweets')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Chocolate Bar',
                    price: 2.50,
                    quantity: 100,
                    category: 'Chocolate'
                });

            expect(res.status).toBe(201);
            expect(res.body.name).toBe('Chocolate Bar');
        });

        it('should deny non-admin', async () => {
            const res = await request(app)
                .post('/api/sweets')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    name: 'Candy',
                    price: 1.00,
                    quantity: 10
                });

            expect(res.status).toBe(403);
        });
    });

    describe('GET /api/sweets', () => {
        beforeAll(async () => {
            // Seed some data
            await request(app).post('/api/sweets').set('Authorization', `Bearer ${adminToken}`).send({
                name: 'Gummy Bears', price: 1.50, quantity: 50, category: 'Gummy'
            });
            await request(app).post('/api/sweets').set('Authorization', `Bearer ${adminToken}`).send({
                name: 'Lollipop', price: 0.50, quantity: 200, category: 'Hard Candy'
            });
        });

        it('should list sweets with pagination', async () => {
            const res = await request(app).get('/api/sweets?page=1&limit=10');
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);
            expect(res.body).toHaveProperty('total');
        });

        it('should filter by search query', async () => {
            const res = await request(app).get('/api/sweets?q=Gummy');
            expect(res.status).toBe(200);
            expect(res.body.data.length).toBe(1);
            expect(res.body.data[0].name).toBe('Gummy Bears');
        });
    });

    describe('PUT /api/sweets/:id', () => {
        let sweetId: string;
        beforeAll(async () => {
            const res = await request(app).post('/api/sweets').set('Authorization', `Bearer ${adminToken}`).send({
                name: 'To Update', price: 10, quantity: 10
            });
            sweetId = res.body.id;
        });

        it('should allow admin to update', async () => {
            const res = await request(app)
                .put(`/api/sweets/${sweetId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ price: 12.50 });

            expect(res.status).toBe(200);
            expect(res.body.price).toBe('12.50');
        });
    });

    describe('DELETE /api/sweets/:id', () => {
        let sweetId: string;
        beforeAll(async () => {
            const res = await request(app).post('/api/sweets').set('Authorization', `Bearer ${adminToken}`).send({
                name: 'To Delete', price: 10, quantity: 10
            });
            sweetId = res.body.id;
        });

        it('should allow admin to delete', async () => {
            const res = await request(app)
                .delete(`/api/sweets/${sweetId}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.status).toBe(204);
        });
    });
});
