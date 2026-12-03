<<<<<<< HEAD
# BigBasket Clone (React + Express + MongoDB)

A learning/demo grocery storefront. It includes product browsing, basket, checkout, and email/password registration and login.

## Requirements
- Node.js LTS and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## 1. Configure MongoDB and backend
Open a terminal in VS Code at the project root, then:

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run seed
npm run dev
```

If PowerShell says `.env` already exists, do not overwrite it; check that it contains your correct `MONGO_URI`, `PORT=5000`, `CLIENT_URL=http://localhost:5173`, and a private `JWT_SECRET`.

Backend health check: open `http://localhost:5000/api/health`. It should report `status: "ok"` and `database: "connected"`.

## 2. Start frontend in a SECOND terminal
From the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL Vite prints, normally `http://localhost:5173`.

## 3. Login / registration
Click Login in the website header. Choose Register to create an account with a name, email and password (minimum 6 characters). Then log in with that email and password. Passwords are hashed in MongoDB; the browser stores a demo JWT token.

## Notes
- This is a student demo, not a production-ready commerce site. Use a unique JWT secret and never commit `.env`.
- If MongoDB is not running, the backend cannot start. Start the MongoDB Windows service or use MongoDB Atlas and update `MONGO_URI`.
- Run `npm run seed` once after starting MongoDB to create database products. Re-running the seed script replaces the products collection.
- The frontend has sample products as a display fallback. Checkout requires products loaded from MongoDB, so seed the database first.
- No real payment gateway is connected.
=======
# bigbasket2
>>>>>>> a62bff207cdf98176817b62c446db287718f00d4
