# Store Rating Platform

Full-stack web app for rating registered stores (1–5). Single login with role-based access.

## Tech Stack
- **Backend:** Node.js, Express.js, Prisma ORM, MySQL 8, JWT auth, bcrypt, express-validator
- **Frontend:** React (Vite), React Router, Axios
- **Testing:** Jest + Supertest (backend)

## Features by Role

### System Administrator
- Dashboard: total users, total stores, total submitted ratings
- Add users (Normal User / Admin / Store Owner) with full validation
- Add stores (optional owner assignment from available Store Owners)
- View/filter/sort users (name, email, address, role)
- View/filter/sort stores (name, email, address, rating)
- View user details; Store Owner details include store name and average rating
- Change password / logout

### Normal User
- Sign up and log in
- View all stores, search by name/address, sort by name/address/rating
- See overall store rating and own submitted rating
- Submit a rating (1–5) or modify an existing rating
- Change password / logout

### Store Owner
- Log in
- Dashboard: store info, average rating (stars + number), total ratings
- List of users who rated their store (name, email, rating, date), sortable
- Change password / logout

## Prerequisites
- Node.js 18+
- MySQL 8.0+

## Setup

### 1. Create database (MySQL)
```sql
CREATE DATABASE store_rating CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

### 2. Backend
```bash
cd backend
npm install
copy .env.example .env   # Windows (or: cp .env.example .env)
```

Edit `backend/.env`:
```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/store_rating?charset=utf8mb4"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:5173"
```

Run migrations and seed:
```bash
npx prisma generate
npx prisma migrate dev --name init
# Important: add the rating range CHECK to the generated migration SQL (MySQL 8.0.16+):
#   ALTER TABLE `Rating` ADD CONSTRAINT `Rating_value_check` CHECK (`value` BETWEEN 1 AND 5);
# If you added it after migrate, run: npx prisma migrate reset (dev only) or apply manually.
npx prisma db seed
npm run dev
```
Backend runs on `http://localhost:5000`.

### 3. Frontend
```bash
cd frontend
npm install
copy .env.example .env   # Windows
npm run dev
```
Frontend runs on `http://localhost:5173`.

`frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

## Seeded Login Credentials
| Role | Email | Password |
|---|---|---|
| System Admin | `admin@storerating.local` | `Admin@123` |
| Store Owner | `owner1@storerating.local` | `Owner@123` |
| Store Owner | `owner2@storerating.local` | `Owner@123` |
| Normal User | `alice@storerating.local` | `User@1234` |
| Normal User | `bob@storerating.local` | `User@1234` |
| Normal User | `carol@storerating.local` | `User@1234` |

## API Endpoints

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Normal user signup |
| POST | `/api/auth/login` | Public | Login (all roles) |
| GET | `/api/auth/me` | Auth | Current user |
| PUT | `/api/auth/password` | Auth | Update password |
| GET | `/api/admin/dashboard` | Admin | Totals (users/stores/ratings) |
| POST | `/api/admin/users` | Admin | Create user (any role) |
| GET | `/api/admin/users` | Admin | List users (filter/sort) |
| GET | `/api/admin/users/:id` | Admin | User details (+store rating for owner) |
| GET | `/api/admin/store-owners/available` | Admin | Owners without a store |
| POST | `/api/admin/stores` | Admin | Create store |
| GET | `/api/admin/stores` | Admin | List stores (filter/sort) |
| GET | `/api/stores` | Normal User | List stores with overall + my rating |
| POST | `/api/stores/:storeId/rating` | Normal User | Submit rating |
| PUT | `/api/stores/:storeId/rating` | Normal User | Modify rating |
| GET | `/api/owner/dashboard` | Store Owner | Store avg + raters list |

Common query params: `name`, `email`, `address`, `role` (admin users), `sortBy`, `order=asc|desc`.

## Validation Rules (frontend + backend)
- **Name:** 20 to 60 characters
- **Address:** max 400 characters
- **Password:** 8–16 chars, at least 1 uppercase letter and 1 special character
- **Email:** standard email format
- **Rating:** integer 1–5

## DB Schema (summary)
- **User** (`id`, `name` varchar(60), `email` unique, `password`, `address` varchar(400), `role` enum `SYSTEM_ADMIN|NORMAL_USER|STORE_OWNER`, timestamps). Indexes: name/email/address.
- **Store** (`id`, `name`, `email` unique, `address`, `ownerId` unique nullable FK→User, timestamps). Indexes: name/email/address.
- **Rating** (`id`, `value` int, `userId` FK→User, `storeId` FK→Store, timestamps). `@@unique([userId, storeId])`, FKs `ON DELETE CASCADE`, CHECK `value BETWEEN 1 AND 5`.

## Tests
```bash
cd backend
npm test
```
Covers register/login, role authorization (403), admin create user/store, rating submit/modify, owner dashboard (Jest + Supertest, mocked Prisma).
