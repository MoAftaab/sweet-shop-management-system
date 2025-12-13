# Sweet Shop Project

A single-page Next.js application with a Node.js backend and PostgreSQL database.

## Features

- **Auth**: Register, Login, JWT Authentication.
- **Sweets**: CRUD operations, Search, Filters, Pagination.
- **Inventory**: Purchase and Restock with transactional safety.
- **Images**: Upload to Cloudinary (unsigned).
- **Admin**: Dashboard for managing sweets.

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL
- Cloudinary Account (for image uploads)

### Environment Variables

Copy `env.example` to `.env` in the root (or set them in your environment).

```
DB_URL=postgres://user:password@localhost:5432/sweetshop
PGTEST_URL=postgres://user:password@localhost:5432/sweetshop_test
JWT_SECRET=supersecretkey
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```

### Backend

1.  Navigate to `apps/backend`:
    ```bash
    cd apps/backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run Migrations:
    Make sure your database exists.
    ```bash
    # Ensure DB_URL is set
    npx ts-node scripts/runMigrations.ts
    ```
4.  Start the server:
    ```bash
    npm run dev
    ```
    Server runs on `http://localhost:3001`.

### Frontend

1.  Navigate to `apps/frontend`:
    ```bash
    cd apps/frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    App runs on `http://localhost:3000`.

## Testing

### Backend Tests

The backend uses Jest and Supertest. It requires a test database.

1.  Create test database:
    ```sql
    CREATE DATABASE sweetshop_test;
    ```
2.  Run tests:
    ```bash
    cd apps/backend
    export PGTEST_URL=postgres://user:password@localhost:5432/sweetshop_test
    npm run test
    ```

### Frontend Tests

The frontend uses Jest and React Testing Library.

1.  Run tests:
    ```bash
    cd apps/frontend
    npm run test
    ```

## API Endpoints

-   `POST /api/auth/register`: Register new user.
-   `POST /api/auth/login`: Login.
-   `GET /api/sweets`: List sweets (supports `q`, `category`, `minPrice`, `maxPrice`, `page`, `limit`).
-   `GET /api/sweets/:id`: Get sweet details.
-   `POST /api/sweets`: Create sweet (Admin).
-   `PUT /api/sweets/:id`: Update sweet (Admin).
-   `DELETE /api/sweets/:id`: Delete sweet (Admin).
-   `POST /api/sweets/:id/purchase`: Purchase sweet.
-   `POST /api/sweets/:id/restock`: Restock sweet (Admin).
-   `POST /api/sweets/:id/image`: Upload image (Admin).

## Database Schema

The schema includes `users`, `sweets`, and `purchases` tables. See `sql/migrations/001_create_schema.sql` for details.
