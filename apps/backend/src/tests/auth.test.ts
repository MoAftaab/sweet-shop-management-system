import request from 'supertest';
import app from '../app';
import { Client } from 'pg';

const TEST_DB_URL = process.env.PGTEST_URL || 'postgres://postgres:postgres@localhost:5432/sweetshop_test';

describe('Auth API', () => {
    let client: Client;

    beforeAll(async () => {
        client = new Client({ connectionString: TEST_DB_URL });
        await client.connect();
        // Clean DB
        await client.query('DELETE FROM users');
    });

    afterAll(async () => {
        await client.end();
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'test@example.com',
                    password: 'password123',
                    name: 'Test User'
                });

            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty('user');
            expect(res.body.user.email).toBe('test@example.com');
            expect(res.body.user).not.toHaveProperty('password_hash');
        });

        it('should fail if email already exists', async () => {
            await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'duplicate@example.com',
                    password: 'password123'
                });

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'duplicate@example.com',
                    password: 'password123'
                });

            expect(res.status).toBe(400);
        });
    });

    describe('POST /api/auth/login', () => {
        beforeAll(async () => {
            await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'login@example.com',
                    password: 'password123'
                });
        });

        it('should login with valid credentials', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                    password: 'password123'
                });

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('token');
            expect(res.body).toHaveProperty('user');
        });

        it('should fail with invalid credentials', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                    password: 'wrongpassword'
                });

            expect(res.status).toBe(401);
        });
    });

    describe('GET /api/auth/me', () => {
        let token: string;

        beforeAll(async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'me@example.com',
                    password: 'password123'
                });

            const loginRes = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'me@example.com',
                    password: 'password123'
                });

            token = loginRes.body.token;
        });

        it('should return user info with valid token', async () => {
            const res = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.email).toBe('me@example.com');
        });

        it('should return 401 without token', async () => {
            const res = await request(app)
                .get('/api/auth/me');

            expect(res.status).toBe(401);
        });
    });
});
