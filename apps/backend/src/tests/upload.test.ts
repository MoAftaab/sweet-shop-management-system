import request from 'supertest';
import app from '../app';
import { Client } from 'pg';
import * as cloudinaryService from '../services/cloudinary';

// Mock cloudinary service
jest.mock('../services/cloudinary');

const TEST_DB_URL = process.env.PGTEST_URL || 'postgres://postgres:postgres@localhost:5432/sweetshop_test';

describe('Image Upload API', () => {
    let client: Client;
    let adminToken: string;
    let sweetId: string;

    beforeAll(async () => {
        client = new Client({ connectionString: TEST_DB_URL });
        await client.connect();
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

        // Create Sweet
        const sweetRes = await request(app).post('/api/sweets').set('Authorization', `Bearer ${adminToken}`).send({
            name: 'Image Sweet', price: 10, quantity: 10
        });
        sweetId = sweetRes.body.id;
    });

    afterAll(async () => {
        await client.end();
    });

    it('should upload image and update sweet', async () => {
        const mockUrl = 'https://res.cloudinary.com/demo/image/upload/v1234567890/sample.jpg';
        (cloudinaryService.uploadToCloudinary as jest.Mock).mockResolvedValue(mockUrl);

        const res = await request(app)
            .post(`/api/sweets/${sweetId}/image`)
            .set('Authorization', `Bearer ${adminToken}`)
            .attach('file', Buffer.from('fake image content'), 'test.jpg');

        expect(res.status).toBe(200);
        expect(res.body.image_url).toBe(mockUrl);

        // Verify in DB
        const dbRes = await client.query('SELECT image_url FROM sweets WHERE id = $1', [sweetId]);
        expect(dbRes.rows[0].image_url).toBe(mockUrl);
    });
});
