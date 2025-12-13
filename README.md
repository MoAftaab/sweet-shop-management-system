# 🍬 Sweet Shop Management System

A full-stack e-commerce application for managing a sweet shop with user authentication, inventory management, shopping cart, and admin dashboard.

![Sweet Shop Home](ScreenShots/WhatsApp%20Image%202025-12-13%20at%2017.51.23_0539ceca.jpg)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [API Endpoints](#-api-endpoints)
- [Project Structure](#-project-structure)
- [AI Usage](#-ai-usage)
- [Screenshots](#-screenshots)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Deployment](#-deployment)

## ✨ Features

### 1. User Authentication
- **JWT-based authentication** with secure token management
- **Role-based access control** (USER and ADMIN roles)
- **Password hashing** using bcrypt for security
- Registration and login functionality

**Why JWT?** Stateless authentication that scales well, no server-side session storage needed, and works seamlessly with REST APIs.

### 2. Sweets Management (CRUD)
- Create, Read, Update, Delete operations for sweets
- **Search functionality** with 3-second debouncing to reduce API calls
- **Category filtering** for easy navigation
- **Price range filtering** for budget-conscious shopping
- **Pagination** for handling large datasets efficiently

**Why Debouncing?** Prevents excessive API calls while user is typing, improving performance and reducing server load.

### 3. Inventory Management
- **Purchase functionality** with stock validation
- **Restock capability** (Admin only)
- **Transactional safety** using PostgreSQL transactions
- Prevents overselling with atomic stock updates

**Why Transactions?** Ensures data consistency - if any part of purchase fails, entire operation rolls back.

### 4. Shopping Cart
- **Server-side persistence** for logged-in users
- **Real-time stock reservation** when adding to cart
- **Optimistic UI updates** for better user experience
- Add, update quantity, and remove items

**Why Server-side Cart?** Persists across devices and sessions, prevents cart abandonment data loss.

### 5. Image Upload
- **Cloudinary integration** for image hosting
- **Unsigned upload preset** for client-side uploads
- Automatic image optimization by Cloudinary

**Why Cloudinary?** CDN-backed image delivery, automatic optimization, and no server storage needed.

### 6. Admin Dashboard
- Manage all sweets from a central dashboard
- Create new sweets with image upload
- Edit existing sweet details
- Delete sweets (with confirmation)

## 🛠 Tech Stack

### Frontend
| Technology | Purpose | Why We Used It |
|------------|---------|----------------|
| **Next.js 14** | React Framework | App Router for better performance, Server Components, built-in routing |
| **TypeScript** | Type Safety | Catch errors at compile time, better IDE support, self-documenting code |
| **Tailwind CSS** | Styling | Utility-first CSS, rapid development, consistent design system |
| **Axios** | HTTP Client | Promise-based, interceptors for auth tokens, better error handling |
| **Lucide React** | Icons | Lightweight, tree-shakeable, consistent icon set |
| **React Context** | State Management | Built-in solution for cart state, no external dependencies |

### Backend
| Technology | Purpose | Why We Used It |
|------------|---------|----------------|
| **Node.js** | Runtime | Non-blocking I/O, large ecosystem, JavaScript everywhere |
| **Express.js** | Web Framework | Minimal, flexible, extensive middleware ecosystem |
| **TypeScript** | Type Safety | Same benefits as frontend, shared types possible |
| **PostgreSQL** | Database | ACID compliance, complex queries, JSON support, reliable |
| **JWT** | Authentication | Stateless, scalable, industry standard |
| **bcrypt** | Password Hashing | Industry standard, configurable work factor |
| **Zod** | Validation | TypeScript-first schema validation, runtime type checking |
| **Multer** | File Upload | Handles multipart/form-data, memory storage for Cloudinary |

### Infrastructure
| Technology | Purpose | Why We Used It |
|------------|---------|----------------|
| **Supabase** | Database Hosting | Free tier, PostgreSQL, easy setup, SSL included |
| **Render** | Backend Hosting | Free tier, auto-deploy from GitHub, easy configuration |
| **Vercel** | Frontend Hosting | Optimized for Next.js, edge network, instant deploys |
| **Cloudinary** | Image CDN | Free tier, automatic optimization, global CDN |

## 🏗 Architecture

![System Architecture](ScreenShots/WhatsApp%20Image%202025-12-13%20at%2018.16.15_fa8e3af3.jpg)

The architecture follows a modern three-tier design:
- **Frontend (Next.js)** - Handles UI rendering, client-side state, and user interactions
- **Backend (Express.js)** - RESTful API layer handling business logic and authentication
- **Database (PostgreSQL)** - Persistent data storage with transactional support
- **External Services** - Cloudinary for image CDN, JWT for stateless authentication

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Sweets
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/sweets` | List sweets (with filters) | No |
| GET | `/api/sweets/:id` | Get sweet details | No |
| POST | `/api/sweets` | Create sweet | Admin |
| PUT | `/api/sweets/:id` | Update sweet | Admin |
| DELETE | `/api/sweets/:id` | Delete sweet | Admin |
| POST | `/api/sweets/:id/purchase` | Purchase sweet | Yes |
| POST | `/api/sweets/:id/restock` | Restock sweet | Admin |
| POST | `/api/sweets/:id/image` | Upload image | Admin |

### Cart
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/cart` | Get cart items | Yes |
| POST | `/api/cart` | Add to cart | Yes |
| PUT | `/api/cart` | Update cart item | Yes |
| DELETE | `/api/cart/:sweetId` | Remove from cart | Yes |

### Query Parameters for GET /api/sweets
- `q` - Search query (name)
- `category` - Filter by category
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 9)

## 📁 Project Structure

```
sweet-shop-management-system/
├── apps/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── controllers/     # Request handlers
│   │   │   │   ├── auth.ts      # Authentication logic
│   │   │   │   ├── cart.ts      # Cart operations
│   │   │   │   ├── inventory.ts # Purchase/restock
│   │   │   │   └── sweets.ts    # CRUD operations
│   │   │   ├── db/
│   │   │   │   └── index.ts     # Database connection pool
│   │   │   ├── middleware/
│   │   │   │   └── auth.ts      # JWT verification
│   │   │   ├── routes/
│   │   │   │   ├── auth.ts      # Auth routes
│   │   │   │   ├── cart.ts      # Cart routes
│   │   │   │   └── sweets.ts    # Sweet routes
│   │   │   ├── services/
│   │   │   │   ├── auth.ts      # Auth business logic
│   │   │   │   ├── cart.ts      # Cart business logic
│   │   │   │   ├── cloudinary.ts# Image upload
│   │   │   │   ├── inventory.ts # Stock management
│   │   │   │   └── sweets.ts    # Sweet business logic
│   │   │   ├── tests/           # Jest test files
│   │   │   ├── app.ts           # Express app setup
│   │   │   └── server.ts        # Server entry point
│   │   ├── scripts/
│   │   │   └── runMigrations.ts # DB migration runner
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── frontend/
│       ├── app/
│       │   ├── admin/           # Admin dashboard pages
│       │   │   ├── create/      # Create sweet page
│       │   │   └── edit/[id]/   # Edit sweet page
│       │   ├── login/           # Login page
│       │   ├── register/        # Register page
│       │   ├── sweets/[id]/     # Sweet detail page
│       │   ├── globals.css      # Global styles
│       │   ├── layout.tsx       # Root layout
│       │   └── page.tsx         # Home page
│       ├── components/
│       │   ├── CartModal.tsx    # Shopping cart modal
│       │   ├── Hero.tsx         # Hero section
│       │   ├── Navbar.tsx       # Navigation bar
│       │   ├── Pagination.tsx   # Pagination component
│       │   ├── SearchFilters.tsx# Search with debounce
│       │   └── SweetCard.tsx    # Sweet display card
│       ├── context/
│       │   └── CartContext.tsx  # Cart state management
│       ├── lib/
│       │   └── api.ts           # API client with Axios
│       ├── tests/               # Jest test files
│       ├── package.json
│       └── tsconfig.json
│
├── sql/
│   ├── migrations/
│   │   └── 001_create_schema.sql # Initial schema
│   └── 002_create_cart.sql       # Cart tables
│
├── ScreenShots/                  # Application screenshots
├── env.example                   # Environment template
└── README.md                     # This file
```

## 🤖 AI Usage

This project was developed with significant assistance from **Claude AI (Anthropic)** as a coding partner. Below is a detailed breakdown of how AI was utilized throughout the development process:

### Code Generation & Scaffolding
| Area | AI Contribution | My Input |
|------|-----------------|----------|
| **Database Schema** | Generated PostgreSQL schema with proper constraints, indexes, and relationships | Defined requirements for users, sweets, purchases, and cart tables |
| **API Endpoints** | Created Express routes, controllers, and services following MVC pattern | Specified endpoint requirements and business logic rules |
| **React Components** | Generated component boilerplate with TypeScript interfaces | Designed UI/UX requirements and component hierarchy |
| **Authentication** | Implemented JWT auth flow with bcrypt password hashing | Defined security requirements and role-based access needs |

### Test-Driven Development (TDD)
AI assisted in implementing a proper TDD workflow:
1. **RED Phase** - AI helped write failing tests first, defining expected behavior
2. **GREEN Phase** - AI generated implementation code to make tests pass
3. **Refactor** - Collaborated on code improvements while maintaining test coverage

Each feature was committed in this TDD cycle, visible in the git history:
- `test(inventory): Add failing tests for purchase and restock (RED)`
- `feat(inventory): Implement purchase and restock with transactional safety (GREEN)`

### Debugging & Problem Solving
| Issue | AI Assistance |
|-------|---------------|
| **Render Deployment Failure** | Diagnosed missing TypeScript compilation, suggested moving `typescript` to dependencies |
| **Database Connection SSL** | Added SSL configuration for Supabase connection with `rejectUnauthorized: false` |
| **Foreign Key Constraints** | Fixed test cleanup order to respect FK relationships |
| **CORS Issues** | Configured proper CORS middleware for cross-origin requests |

### Code Review & Best Practices
- **Security**: AI suggested using environment variables for secrets, proper password hashing
- **Performance**: Implemented 3-second debouncing on search to reduce API calls
- **Transactions**: Used PostgreSQL transactions for inventory operations to ensure data consistency
- **Error Handling**: Added proper try-catch blocks and error responses

### Documentation
- AI generated this comprehensive README with proper markdown formatting
- Created detailed API documentation with endpoint tables
- Documented project structure and architecture

### Git Workflow
AI assisted with:
- Proper commit message formatting following conventional commits
- Feature-wise commits for clean git history
- Co-authored commits acknowledging AI contribution:
  ```
  Co-authored-by: claude <AI@users.noreply.github.com>
  ```

### What I Did Manually
- **Architecture Decisions**: Chose the tech stack and overall system design
- **UI/UX Design**: Designed the visual layout and user experience
- **Business Logic**: Defined all business rules and requirements
- **Testing**: Ran and validated all tests locally
- **Deployment**: Configured Render, Vercel, and Supabase manually
- **Code Review**: Reviewed and approved all AI-generated code before committing

### Why Use AI for Development?
1. **Faster Development** - Reduced boilerplate coding time significantly
2. **Best Practices** - AI suggested industry-standard patterns and practices
3. **Learning** - Learned new techniques and approaches through AI explanations
4. **Debugging** - Quick identification and resolution of issues
5. **Documentation** - Comprehensive docs that would take hours to write manually

> **Note**: All AI-generated code was reviewed, tested, and validated before being committed. The AI served as a coding assistant, not a replacement for understanding the codebase.

## 📸 Screenshots

### Home Page - Sweet Collection
![Home Page](ScreenShots/WhatsApp%20Image%202025-12-13%20at%2017.51.23_0539ceca.jpg)

### Sweet Details
![Sweet Details](ScreenShots/WhatsApp%20Image%202025-12-13%20at%2017.51.31_7b9dc0c6.jpg)

### Search & Filters
![Search Filters](ScreenShots/WhatsApp%20Image%202025-12-13%20at%2017.52.15_6007b1a6.jpg)

### Admin Dashboard
![Admin Dashboard](ScreenShots/WhatsApp%20Image%202025-12-13%20at%2017.54.37_712d1cf3.jpg)

### Shopping Cart
![Shopping Cart](ScreenShots/WhatsApp%20Image%202025-12-13%20at%2017.55.21_a5a2e6c6.jpg)

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL database
- Cloudinary account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/MoAftaab/sweet-shop-management-system.git
   cd sweet-shop-management-system
   ```

2. **Backend Setup**
   ```bash
   cd apps/backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd apps/frontend
   npm install
   ```

4. **Database Setup**
   ```bash
   # Run migrations
   cd apps/backend
   npx ts-node scripts/runMigrations.ts
   ```

5. **Start Development Servers**
   ```bash
   # Backend (from apps/backend)
   npm run dev
   
   # Frontend (from apps/frontend)
   npm run dev
   ```

## 🔐 Environment Variables

Create `.env` file in `apps/backend/`:

```env
DB_URL=postgresql://user:password@host:5432/database
PGTEST_URL=postgresql://user:password@host:5432/test_database
JWT_SECRET=your_jwt_secret_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

## 🌐 Deployment

### Backend (Render)
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Root Directory:** `apps/backend`

### Frontend (Vercel)
- **Framework:** Next.js
- **Root Directory:** `apps/frontend`

### Database (Supabase)
- Create a new project
- Copy the connection string to `DB_URL`

## 🧪 Testing

```bash
# Backend tests
cd apps/backend
npm test

# Frontend tests
cd apps/frontend
npm test
```

## 📝 License

MIT License

## 👨‍💻 Author

**MoAftaab**

---

Built with ❤️ using Next.js, Express, and PostgreSQL
