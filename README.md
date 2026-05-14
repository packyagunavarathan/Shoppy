# Shopyy

Full-stack e-commerce web app inspired by Flipkart: **React + Material UI** storefront and **Node.js + Express + PostgreSQL** REST API with **JWT** authentication, role-based access (`admin` / `customer`), wishlist, and an admin console.

## Repository layout

```
Shopyy/
├── client/                 # Vite + React SPA (storefront + admin UI)
│   ├── public/
│   ├── src/
│   │   ├── api/            # Axios instance + JWT interceptor
│   │   ├── components/     # Navbar, ProductCard, CartDrawer, filters, layouts
│   │   ├── context/        # AuthContext, CartContext
│   │   ├── pages/          # SignIn, SignUp, Home, Cart, Checkout, Orders, …
│   │   ├── theme.js        # MUI theme (Flipkart-inspired colors)
│   │   ├── App.jsx         # Routes & providers
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js      # Dev server + /api proxy
│   ├── package.json
│   └── .env.example
├── server/                 # Express REST API
│   ├── src/
│   │   └── index.js        # App entry, middleware, route mounting
│   ├── routes/             # auth, categories, products, orders, wishlist, admin
│   ├── middleware/         # JWT verification, role checks
│   ├── db/                 # pool.js, schema.sql, setup.js, seed.js
│   ├── package.json
│   └── .env.example
└── README.md
```

## Prerequisites

- **Node.js** 18+ (recommended)
- **PostgreSQL** 14+ (any recent version with standard SQL)
- **npm** (ships with Node)

## Quick start

### 1. Database

Create a database (example name: `shopyy`):

```sql
CREATE DATABASE shopyy;
```

### 2. Server configuration

```bash
cd server
cp .env.example .env
```

Edit **`.env`**:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string, e.g. `postgres://user:pass@localhost:5432/shopyy` |
| `JWT_SECRET` | Long random string used to sign access tokens |
| `PORT` | API port (default `3001` if omitted) |
| `CLIENT_ORIGIN` | Allowed CORS origin for the browser app (default `http://localhost:5173`) |

Apply schema and optional demo data:

```bash
npm install
npm run db:setup    # runs db/schema.sql
npm run db:seed     # inserts sample categories/products if table is empty
npm run dev         # or: npm start
```

API base URL: `http://localhost:<PORT>` (default **3001**).

### 3. Client configuration

```bash
cd client
cp .env.example .env   # optional
npm install
npm run dev
```

Dev app: **http://localhost:5173**. Requests to **`/api/*`** are proxied to the server (see `client/vite.config.js`).

**Production / custom API URL:** set `VITE_API_URL` to the API origin (no trailing slash), e.g. `https://api.example.com`. If unset, the built app still expects requests under `/api` (configure your reverse proxy accordingly).

### 4. Production build (client)

```bash
cd client
npm run build
npm run preview   # optional local preview of dist/
```

---

## Server: npm modules (dependencies)

| Package | Version (range) | Role |
|---------|-----------------|------|
| **express** | ^4.21.0 | HTTP server and routing |
| **pg** | ^8.13.0 | PostgreSQL client (connection pool) |
| **bcrypt** | ^5.1.1 | Password hashing for `users.password_hash` |
| **jsonwebtoken** | ^9.0.2 | JWT creation and verification |
| **cors** | ^2.8.5 | Cross-origin requests from the browser app |
| **dotenv** | ^16.4.5 | Load `server/.env` into `process.env` |

There are **no devDependencies** on the server; runtime uses Node’s built-in **ES modules** (`"type": "module"`).

### Server scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `start` | `node src/index.js` | Run API (production-style) |
| `dev` | `node --watch src/index.js` | Run API with file watch restart |
| `db:setup` | `node db/setup.js` | Execute `db/schema.sql` |
| `db:seed` | `node db/seed.js` | Seed sample categories/products |

### REST API overview

**Auth (public)**

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/auth/signup` | Register (`name`, `email`, `password`, `role`: `admin` \| `customer`) |
| `POST` | `/auth/signin` | Login; returns `{ token, user }` |

**Categories**

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/categories` | — | List categories |
| `POST` | `/categories` | Admin JWT | Create category |

**Products**

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/products` | — | List products. Query: `category_id`, `search`, `sort` (`price_asc`, `price_desc`, `newest`, `popular`), `min_price`, `max_price` |
| `POST` | `/products` | Admin | Create product |
| `PUT` | `/products/:id` | Admin | Update product |
| `DELETE` | `/products/:id` | Admin | Delete product |

**Orders**

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/orders` | User JWT | Place order (`items[]`, `delivery_address`) |
| `GET` | `/orders/my` | User JWT | Current user’s orders + line items |
| `GET` | `/orders` | Admin | All orders + customer + line items |
| `PUT` | `/orders/:id/status` | Admin | Body: `status` — `Pending` \| `Shipped` \| `Delivered` |

**Wishlist**

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/wishlist` | User JWT | Current user’s wishlist |
| `POST` | `/wishlist/:product_id` | User JWT | Add product |
| `DELETE` | `/wishlist/:product_id` | User JWT | Remove product |

**Admin dashboard**

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/admin/summary` | Admin | Totals + sales-by-category for charts |

**Health**

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | `{ ok: true }` |

Authenticated requests send header: **`Authorization: Bearer <token>`**.

### Database schema (summary)

- **users** — `id`, `name`, `email`, `password_hash`, `role`, `created_at`
- **categories** — `id`, `name`
- **products** — `id`, `name`, `description`, `image_url`, `category_id`, `purchase_price`, `selling_price`, `stock`, `created_at`
- **orders** — `id`, `user_id`, `total_amount`, `status`, `delivery_address`, `created_at`
- **order_items** — `id`, `order_id`, `product_id`, `quantity`, `price_at_purchase`
- **wishlist** — `id`, `user_id`, `product_id`, `created_at`, unique `(user_id, product_id)`

Full DDL: **`server/db/schema.sql`**.

---

## Client: npm modules

### Runtime dependencies (`dependencies`)

| Package | Version (range) | Role |
|---------|-----------------|------|
| **react** | ^18.3.1 | UI library |
| **react-dom** | ^18.3.1 | React DOM renderer |
| **react-router-dom** | ^6.28.0 | SPA routing, protected routes |
| **@mui/material** | ^6.1.6 | Material UI components |
| **@mui/icons-material** | ^6.1.6 | Icon set used across the UI |
| **@emotion/react** | ^11.13.3 | MUI styling engine (required peer) |
| **@emotion/styled** | ^11.13.0 | Styled API for MUI |
| **@mui/x-data-grid** | ^7.22.1 | Data tables for admin products/orders |
| **axios** | ^1.7.7 | HTTP client; JWT attached via interceptor |
| **recharts** | ^2.13.3 | Admin dashboard bar chart |

### Development dependencies (`devDependencies`)

| Package | Version (range) | Role |
|---------|-----------------|------|
| **vite** | ^5.4.10 | Dev server, bundler, production build |
| **@vitejs/plugin-react** | ^4.3.3 | React + Fast Refresh for Vite |

### Client scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Vite dev server (default port 5173) |
| `npm run build` | Production build → `client/dist` |
| `npm run preview` | Serve the production build locally |

### Frontend routes (high level)

| Path | Notes |
|------|--------|
| `/signin`, `/signup` | Public auth |
| `/` | Storefront home (protected): hero, categories, filters, product grid |
| `/cart`, `/checkout`, `/order-confirmation` | Cart (localStorage), checkout, confirmation |
| `/orders`, `/wishlist` | User orders and wishlist |
| `/admin` | Admin only; others redirected to **`/403`** |
| `/403` | Forbidden (e.g. customer attempted admin) |

JWT and a minimal **user** object are stored in **`localStorage`**; the Axios instance in **`client/src/api/client.js`** adds **`Authorization`** on each request.

---

## Security notes (production)

- Use a strong **`JWT_SECRET`** and HTTPS for the API.
- Restrict **`POST /auth/signup`** `role=admin` in production if you do not want self-service admins.
- Keep **PostgreSQL** credentials out of version control; use `.env` locally and secret managers in deployment.

## License

Private / unlicensed unless you add a `LICENSE` file.

