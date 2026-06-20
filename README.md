# Crave — South Indian Cloud Kitchen

A full-stack, containerized cloud-kitchen ordering app: **.NET 8 Web API + PostgreSQL + React (Vite + TypeScript)**, styled with the warm, editorial **"Crave"** theme (tomato ember + saffron on a cream canvas, Fraunces/Inter type, Framer Motion).

It sells a daily **Lunch & Dinner of the day**, à-la-carte tiffin & biryani, **specials** (medu vada, rose milk, nannari sharbath) and take-home **fresh idli/dosa batter** sold by the kg.

## Quick start

```bash
docker compose up --build
```

| Service  | URL                                  |
|----------|--------------------------------------|
| Frontend | http://localhost:3000                |
| API      | http://localhost:5000                |
| Health   | http://localhost:5000/health         |

The database auto-creates its schema and seeds the cloud-kitchen catalogue (today's lunch/dinner, tiffin, specials, fresh batter, biryani & beverages) on first boot.

> **Upgrading an existing volume:** schema is built with `EnsureCreated()`, which does **not** alter existing tables. The new `Unit` / `MealSlot` columns only appear on a fresh database — drop the `db` volume (`docker compose down -v`) or add an EF migration when upgrading a populated install.

### Demo accounts
- **Admin:** `admin` / `admin123` (menu + order management)
- **User:** register any account from the UI.

## Features

**User**
- Register / login (JWT auth)
- See the **Today's Kitchen** banner — the Lunch & Dinner of the day, highlighted
- Browse the full menu with photos, descriptions, prices, per-unit pricing (e.g. batter "/ kg", rose milk "/ glass"), and category filters
- Add to a slide-in cart, adjust quantities, see the running total, and submit an order
- Track order status (Pending → Preparing → Out for delivery → Delivered)

**Admin**
- Full menu CRUD (name, description, price, image, category, **selling unit**)
- Promote any item to the **Lunch / Dinner of the day** slot via a dropdown — it then surfaces in Today's Kitchen
- View all orders and update their status via dropdown

## Architecture

```
frontend (nginx :80) ──/api proxy──▶ backend (.NET :80) ──▶ postgres :5432
        :3000                              :5000
```

- The browser only ever talks to the **frontend origin**. In Docker, nginx proxies `/api/*` to the backend container; in local dev, the Vite dev server does the same. This avoids browser CORS entirely. CORS is still configured on the API (config-driven origins) for split-origin scenarios.
- **JWT** carries an `Admin` role claim; admin endpoints use `[Authorize(Roles = "Admin")]`.
- API responses use **DTOs** (`backend/Dtos/Dtos.cs`) — never raw EF entities — so there are no navigation cycles and `PasswordHash` is never serialized (also `[JsonIgnore]`'d as defense-in-depth).
- **DataProtection** keys persist to a Docker volume (`dpkeys`) so tokens survive restarts.
- Schema is created on startup via `EnsureCreated()` with a bounded retry loop while Postgres finishes starting; seeding is idempotent. (No EF migration files — `EnsureCreated` builds the full current model. Add migrations if you need schema versioning.)

## Project layout

```
backend/
  Controllers/        Auth, Menu, Orders (role-based, DTO responses)
  Data/               AppDbContext, idempotent SeedData
  Dtos/               request + response DTOs
  Models/             User, MenuItem (+ Unit, MealSlot enum), Order, OrderItem
  Program.cs          CORS, JWT, JSON (string enums), DataProtection, startup seed
frontend/
  src/
    components/       TopNav, Hero, CuisineChips, DishCard, CartDrawer, StatusTracker, ThemeToggle
    context/          AuthContext, CartContext
    lib/              api client, types, formatters
    pages/            Home, Login, Register, MyOrders, AdminDashboard
    styles.css        Tailwind entry + Crave design tokens (light/dark)
  tailwind.config.js  token → utility mapping
  nginx.conf          SPA routing + /api reverse proxy
docker-compose.yml    db (healthcheck) + backend + frontend, volumes, healthchecks
```

## API reference

| Method | Route                       | Auth   | Purpose                         |
|--------|-----------------------------|--------|---------------------------------|
| POST   | `/api/auth/register`        | —      | Create account                  |
| POST   | `/api/auth/login`           | —      | Get JWT + user info             |
| GET    | `/api/menu`                 | —      | List menu items                 |
| GET    | `/api/menu/{id}`            | —      | Get one item                    |
| POST   | `/api/menu`                 | Admin  | Create item                     |
| PUT    | `/api/menu/{id}`            | Admin  | Update item                     |
| DELETE | `/api/menu/{id}`            | Admin  | Delete item                     |
| POST   | `/api/orders`               | User   | Place an order                  |
| GET    | `/api/orders/my`            | User   | My orders                       |
| GET    | `/api/orders/{id}`          | Owner/Admin | One order                  |
| GET    | `/api/orders`               | Admin  | All orders                      |
| PUT    | `/api/orders/{id}/status`   | Admin  | Update order status             |

## Configuration

Set via environment (see `docker-compose.yml`):

| Variable                              | Notes                                                        |
|---------------------------------------|--------------------------------------------------------------|
| `ConnectionStrings__DefaultConnection`| Postgres connection string                                   |
| `Jwt__Key`                            | **≥ 32 bytes** (HS256). Override with `JWT_KEY` env or secrets manager in prod. |
| `Jwt__Issuer`                         | Token issuer                                                 |
| `Cors__Origins`                       | Comma-separated allowed origins                              |
| `DataProtection__KeysPath`            | Where DP keys persist (mounted volume in Docker)             |

> **Security note:** the compose file ships a development `Jwt__Key` default. For any real deployment, supply your own via `JWT_KEY` (or a secrets manager) and rotate periodically.

## Local development (without Docker)

```bash
# Postgres must be running on localhost:5432 (db "fooddelivery", user/pass postgres)
cd backend && dotnet run          # http://localhost:5000, uses appsettings.Development.json
cd frontend && npm install && npm run dev   # http://localhost:3000, proxies /api → :5000
```
