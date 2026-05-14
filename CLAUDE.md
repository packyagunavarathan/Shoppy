# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Server (`cd server`)
```bash
npm run dev          # Start API with --watch auto-restart (port 3001)
npm start            # Production start
npm run db:setup     # Apply schema.sql (drops and recreates all tables)
npm run db:seed      # Insert sample categories/products (skips if data exists)
```

### Client (`cd client`)
```bash
npm run dev          # Vite dev server (port 5173, proxies /api → localhost:3001)
npm run build        # Production build → client/dist/
npm run preview      # Serve production build locally
```

There are no test scripts in either package.

## Architecture

### Two independent packages
- `server/` — Express REST API, ES modules (`"type": "module"`), no build step
- `client/` — Vite + React SPA, also ES modules

They share no code. Run `npm install` separately in each directory.

### Request flow
```
Browser → /api/* (Vite proxy in dev, reverse proxy in prod)
       → Express routes
       → middleware/auth.js (JWT verify)
       → pg Pool (server/db/pool.js) → PostgreSQL
```

In dev the Vite proxy strips the `/api` prefix before forwarding to Express. The `client/src/api/client.js` Axios instance always prefixes `baseURL` with `/api` (or `VITE_API_URL` if set).

### Auth & authorization
- `POST /auth/signup` and `POST /auth/signin` are the only public routes.
- JWT payload: `{ sub: userId, role: 'admin'|'customer' }`, signed with `JWT_SECRET`, 7-day expiry.
- Three middleware helpers in `server/middleware/auth.js`:
  - `authenticateToken` — requires valid JWT
  - `optionalAuth` — attaches user if JWT present, continues either way
  - `requireRole('admin')` — must follow `authenticateToken`
- Client stores token + user object in `localStorage`; the Axios interceptor in `client/src/api/client.js` attaches `Authorization: Bearer <token>` on every request.
- `AuthContext` (`client/src/context/AuthContext.jsx`) exposes `user`, `token`, `signIn`, `signOut`.

### Route protection (client)
- `<ProtectedRoute>` — redirects unauthenticated users to `/signin`
- `<AdminRoute>` — redirects non-admins to `/403`
- All store pages live inside `<StoreLayout>` (Navbar + `<Outlet>`), which is nested inside `<ProtectedRoute>`

### State management
- Auth state: `AuthContext` (React context, localStorage-backed)
- Cart state: `CartContext` — cart lives entirely in `localStorage`, never sent to server until checkout (`POST /orders`)
- No global store (Redux etc.); server data is fetched per-page with `useEffect`

### Database
- Single pool instance exported from `server/db/pool.js`; reads `DATABASE_URL` from env.
- Schema is in `server/db/schema.sql`; `db:setup` drops and recreates all tables (destructive).
- `order_items.price_at_purchase` captures price at order time; `products.purchase_price` is cost, `selling_price` is displayed price.

## Environment variables

### `server/.env`
| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | e.g. `postgres://user:pass@localhost:5432/shopyy` |
| `JWT_SECRET` | Yes | Long random string |
| `PORT` | No | Defaults to `3001` |
| `CLIENT_ORIGIN` | No | CORS origin, defaults to `http://localhost:5173` |

### `client/.env` (optional)
| Variable | Notes |
|---|---|
| `VITE_API_URL` | Override API base URL for production builds; dev uses the Vite proxy |
