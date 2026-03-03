# Farmer–Retailer Platform

Next.js app with two roles: **Farmer** (musk melon photo upload + disease check, buy machinery) and **Retailer** (post machinery, receive order notifications).

## Setup

1. Copy `.env.example` to `.env.local` and set:
   - `MONGODB_URI` – MongoDB connection string (e.g. `mongodb://localhost:27017/farmer-retailer`)
   - `SESSION_SECRET` – At least 32 characters for signing session cookies

2. Install and run:

```bash
npm install
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000). Register as Farmer or Retailer.

## Features

- **Farmer:** Upload a musk melon image; result is derived from the **file name** (substrings `a`, `b`, `c`, `d` map to diseases A–D; otherwise “healthy”). Suggested medicine is shown. Farmers can browse and buy machinery; retailers are notified of new orders with an in-app “new” badge and can mark orders as read.
- **Retailer:** Add/edit/remove machinery listings. View incoming orders and mark them as read.

## Tech

- Next.js (App Router), MongoDB, session auth (JWT in httpOnly cookie), Tailwind CSS.
