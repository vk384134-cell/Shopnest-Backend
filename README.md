# ShopNest E-commerce REST API

REST API built with Node.js, Express 5, and MongoDB (Mongoose), featuring JWT authentication, role-based access control (`user` / `admin`), product management with filtering, order processing with server-side price calculation, and structured error handling.

## Project Structure

```text
.
├── config/        # db.js, env.js
├── models/        # User.js, Product.js, Order.js
├── controllers/   # authController.js, productController.js, orderController.js
├── routes/        # authRoutes.js, productRoutes.js, orderRoutes.js
├── middleware/    # auth.js, requireRole.js, errorHandler.js, notFound.js
├── utils/         # ApiError.js
├── scripts/       # seedAdmin.js
├── app.js         # Express app setup
├── server.js      # DB connection and server start
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js (current LTS)
- MongoDB (local server or MongoDB Atlas URI)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from the template:
   ```bash
   cp .env.example .env
   ```

3. Configure all required environment variables in `.env`:

   | Variable | Description | Example |
   |---|---|---|
   | `PORT` | HTTP port for the API server | `3000` |
   | `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/shopnest` |
   | `JWT_SECRET` | Strong secret for signing JWTs | *(random 32+ char string)* |
   | `JWT_EXPIRES_IN` | Token lifetime (e.g. `1h`, `1d`) | `1d` |
   | `ADMIN_EMAIL` | Seeded admin account email | `admin@example.com` |
   | `ADMIN_PASSWORD` | Seeded admin password (min 8 chars) | *(strong password)* |

   The server validates all variables at startup and exits immediately with a clear error message if any are missing.

## Admin Seeding

Create the initial admin account from `.env` (safe to run multiple times; skips if the email already exists):

```bash
npm run seed:admin
```

## Running the Server

```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

The server only starts listening after MongoDB connects successfully.

## Response Format

**Success:**
```json
{
  "success": true,
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "status": 400,
    "message": "Validation failed",
    "details": []
  }
}
```

## Endpoints

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Password ≥ 8 chars; ignores any `role` in body; returns `201` with JWT |
| `POST` | `/api/auth/login` | Public | Returns `200` with JWT; same `401` message for unknown email or wrong password |
| `GET` | `/api/products` | Public | Optional `?category=` and inclusive `?maxPrice=` (combinable) |
| `GET` | `/api/products/:id` | Public | `404` if not found, `400` if invalid ObjectId |
| `POST` | `/api/products` | Admin | Create product |
| `PUT` | `/api/products/:id` | Admin | Update product (runs schema validators, returns updated doc) |
| `DELETE` | `/api/products/:id` | Admin | Delete product |
| `POST` | `/api/orders` | Authenticated | Calculates prices/totals server-side; ignores client prices, totals, `userId`, `status` |
| `GET` | `/api/orders/my` | Authenticated | Current user's orders, newest first, populated `userId` (`name email`) and `items.productId` |
| `PUT` | `/api/orders/:id/status` | Admin | Accepts `pending`, `shipped`, or `delivered` |

## Sample `curl` Requests

### Health check
```bash
curl http://localhost:3000/health
```

### Register a user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"Password123!"}'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"your-admin-password"}'
```

### List products (with optional filters)
```bash
curl "http://localhost:3000/api/products?category=electronics&maxPrice=100"
```

### Create a product (Admin)
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{"name":"Mechanical Keyboard","description":"Tactile switches","price":89.99,"category":"electronics"}'
```

### Update a product (Admin)
```bash
curl -X PUT http://localhost:3000/api/products/<PRODUCT_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{"price":79.99}'
```

### Delete a product (Admin)
```bash
curl -X DELETE http://localhost:3000/api/products/<PRODUCT_ID> \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

### Place an order (Authenticated)
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <USER_TOKEN>" \
  -d '{"items":[{"productId":"<PRODUCT_ID>","quantity":2}]}'
```

### Get my orders (Authenticated)
```bash
curl http://localhost:3000/api/orders/my \
  -H "Authorization: Bearer <USER_TOKEN>"
```

### Update order status (Admin)
```bash
curl -X PUT http://localhost:3000/api/orders/<ORDER_ID>/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{"status":"shipped"}'
```
