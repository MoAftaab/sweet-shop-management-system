import app from './app';
import dotenv from 'dotenv';
import { Client } from 'pg';

dotenv.config();

const PORT = process.env.PORT || 3001;

// Database connection check
const dbUrl = process.env.DB_URL;
if (dbUrl) {
    const client = new Client({ connectionString: dbUrl });
    client.connect()
        .then(() => {
            console.log('Connected to database');
            client.end();
        })
        .catch(err => console.error('Database connection error:', err));
}

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
