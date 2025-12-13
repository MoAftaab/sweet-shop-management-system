import fs from 'fs';
import path from 'path';
import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const runMigrations = async () => {
    const dbUrl = process.env.DB_URL || process.env.PGTEST_URL;

    if (!dbUrl) {
        console.error('DB_URL or PGTEST_URL environment variable is not set.');
        process.exit(1);
    }

    const client = new Client({
        connectionString: dbUrl,
    });

    try {
        await client.connect();
        console.log('Connected to database.');

        // Run 001
        let migrationPath = path.join(__dirname, '../../../sql/001_create_schema.sql');
        let sql = fs.readFileSync(migrationPath, 'utf8');
        console.log('Running migration: 001_create_schema.sql');
        await client.query(sql);

        // Run 002
        migrationPath = path.join(__dirname, '../../../sql/002_create_cart.sql');
        sql = fs.readFileSync(migrationPath, 'utf8');
        console.log('Running migration: 002_create_cart.sql');
        await client.query(sql);
        console.log('Migration completed successfully.');

    } catch (err) {
        console.error('Error running migration:', err);
        process.exit(1);
    } finally {
        await client.end();
    }
};

if (require.main === module) {
    runMigrations();
}

export default runMigrations;
