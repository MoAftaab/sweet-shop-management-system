import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DB_URL,
    max:5,
    ssl:{
        rejectUnauthorized: false
    }
});

export default pool;
