# PeripheralStore — Full-Stack E-Commerce

A full-stack e-commerce application for computer peripherals. Built with **Go + Gin** (backend) and **React + Vite + Tailwind CSS v4** (frontend).

## Tech Stack

| Layer | Technology |
| --- |---|
| Frontend | React 19, Vite 8, Tailwind CSS v4, React Router, TanStack Query, Axios |
| Backend | Go, Gin, GORM, JWT (golang-jwt/jwt v5) |
| Database | MySQL 8.0 |
| Cache | Redis 7 |
| Queue | RabbitMQ 3.13 |
| Infrastructure | Docker Compose |

---

## Prerequisites

- [Docker + Docker Compose](https://docs.docker.com/get-docker/)
- [Go 1.26+](https://go.dev/dl/)
- [Node.js 22+](https://nodejs.org/)
- `make` (usually pre-installed on macOS/Linux)
- MySQL client (optional, for `make migrate`)

---

## Quick Start

### 1. Start Everything

```bash
# From the root of the repository
make dev
```

This starts Docker infrastructure (MySQL, Redis, RabbitMQ), the backend API, and the frontend dev server. The browser opens automatically at `http://localhost:5173` once the API is ready.

### 2. Seed the Database (300 Products)

```bash
make seed
```

### 3. Stop Everything

```bash
make down
```

---

## Makefile Targets

Run all targets from the **root** of the repository.

| Target | Description |
| --- |---|
| `make dev` | Start infra, backend & frontend; auto-open browser when API is ready |
| `make down` | Stop backend, frontend, and Docker infrastructure |
| `make run-backend` | Run only the backend API server |
| `make run-frontend` | Run only the frontend dev server |
| `make build` | Compile backend binary to `backend/bin/server` |
| `make seed` | Seed 300 products into MySQL |
| `make test` | Run all Go tests |
| `make tidy` | Run `go mod tidy` |
| `make migrate` | Apply `migrations/001_schema.sql` via MySQL CLI |
| `make infra-up` | Start Docker infrastructure only |
| `make infra-down` | Stop Docker infrastructure only |
| `make infra-logs` | Tail infrastructure logs |
| `make clean` | Remove compiled binaries |
| `make help` | Print all available targets |

---

## API Endpoints

### Public

| Method | Path | Description |
| --- |---| --- |
| `GET` | `/api/v1/health` | Health check |
| `POST` | `/api/v1/auth/register` | Register new user |
| `POST` | `/api/v1/auth/login` | Login |
| `GET` | `/api/v1/products` | List products (with filters) |
| `GET` | `/api/v1/products/:id` | Get product by ID |
| `GET` | `/api/v1/categories` | List categories |

### Protected (requires `Authorization: Bearer <token>`)

| Method | Path | Description |
| --- |---| --- |
| `GET` | `/api/v1/cart` | Get cart |
| `POST` | `/api/v1/cart/items` | Add item to cart |
| `PUT` | `/api/v1/cart/items/:id` | Update item quantity |
| `DELETE` | `/api/v1/cart/items/:id` | Remove item |
| `DELETE` | `/api/v1/cart` | Clear cart |
| `POST` | `/api/v1/orders` | Place order |
| `GET` | `/api/v1/orders` | List orders |
| `GET` | `/api/v1/orders/:id` | Get order detail |
| `GET` | `/api/v1/user/profile` | Get profile |
| `PUT` | `/api/v1/user/profile` | Update profile |

#### Product Filter Query Params (`GET /products`)

| Param | Type | Description |
| --- |---| --- |
| `search` | string | Full-text search (name, description, brand) |
| `category_id` | int | Filter by category |
| `brand` | string | Filter by brand name |
| `min_price` | int | Minimum price (IDR) |
| `max_price` | int | Maximum price (IDR) |
| `page` | int | Page number (default: 1) |
| `limit` | int | Items per page (default: 20) |

---

## Environment Variables

### `backend/.env`

```
APP_PORT=8080
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=ecommerce_user
DB_PASSWORD=ecommerce_pass
DB_NAME=ecommerce_db
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=redispassword
RABBITMQ_URL=amqp://rabbit_user:rabbit_pass@localhost:5672/
JWT_SECRET=change-this-to-a-strong-random-secret-in-production
JWT_EXPIRY_HOURS=72
```

> **Warning:** Change `JWT_SECRET` in production.

---

## Services

| Service | URL | Credentials |
| --- |---| --- |
| Backend API | `http://localhost:8080` | — |
| Frontend | `http://localhost:5173` | — |
| RabbitMQ Management | `http://localhost:15672` | `rabbit_user` / `rabbit_pass` |
| MySQL | `localhost:3306` | `ecommerce_user` / `ecommerce_pass` |
| Redis | `localhost:6379` | password: `redispassword` |

---

## Frontend Pages

| Path | Description |
| --- |---|
| `/` | Home — hero + featured products |
| `/products` | Product listing with filters |
| `/products/:id` | Product detail |
| `/cart` | Shopping cart |
| `/checkout` | Checkout with shipping form |
| `/login` | Login |
| `/register` | Register |
| `/orders` | Order history |
| `/orders/:id` | Order detail |
| `/profile` | User profile |

---

## Database Schema

7 tables: `categories`, `users`, `products`, `carts`, `cart_items`, `orders`, `order_items`.

Schema is applied automatically by MySQL Docker via `backend/migrations/001_schema.sql` on first start.

Prices are stored as `BIGINT` in Indonesian Rupiah (IDR), no decimals.

---

## Stopping Services

```bash
# Stop backend, frontend, and all Docker infrastructure
make down

# Stop Docker infrastructure only
make infra-down

# Stop and remove containers + data volumes (fresh start)
docker-compose down -v
```
