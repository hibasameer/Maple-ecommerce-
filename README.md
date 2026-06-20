# MERN E-Commerce Platform

A full-stack e-commerce application (React + Express + MongoDB) built from the
project spec. This repository contains the **working core vertical slice**:
authentication, product catalog, cart, checkout, orders, and an admin product
dashboard — all running end-to-end locally with **zero external accounts
required** thanks to an in-memory database fallback.

```
ecommerce/
├── server/   Express + Mongoose REST API (JWT auth, products, orders, admin)
└── client/   React + Vite + Tailwind single-page app
```

## Quick start

You need two terminals.

### 1. Backend

```bash
cd server
npm install
npm run seed     # creates sample products + an admin user (first run only)
npm run dev      # API on http://localhost:5000
```

By default the server boots an **in-memory MongoDB** — nothing to install. To use
a real database instead, copy `.env.example` to `.env` and set `MONGO_URI`
(e.g. a MongoDB Atlas connection string).

### 2. Frontend

```bash
cd client
npm install
npm run dev      # app on http://localhost:5173
```

The Vite dev server proxies `/api` to the backend, so just open the app.

## Seeded logins

| Role  | Email                | Password    |
|-------|----------------------|-------------|
| Admin | admin@shop.test      | admin123    |
| User  | user@shop.test       | user123     |

## What's implemented vs. spec

This slice covers the **core commerce path** end-to-end:

- ✅ Register / login with JWT + bcrypt, protected routes, role-based admin guard
- ✅ Product listing with search, category filter, sorting, pagination
- ✅ Product detail page
- ✅ Cart (client-side, persisted) with quantity management and live totals
- ✅ Checkout with **server-side price re-calculation** (never trusts the client total)
- ✅ Order placement + order history + order detail
- ✅ Admin dashboard: product create / edit / delete, view all orders, update status

### Stubbed behind env config (run in mock mode, flip live with keys)

- 💳 Payments (Stripe / Razorpay) — orders default to "Cash on Delivery" / mock-paid
- ☁️ Image uploads (Cloudinary) — products use image URLs for now
- 🔑 Google OAuth — email/password only for now

### Not yet built (slots into the same architecture)

Wishlist, reviews & ratings, coupons, brands, inventory alerts, analytics charts,
notifications, dark mode. The models and routes are structured so these are
additive — see `server/src/routes` for where they plug in.
