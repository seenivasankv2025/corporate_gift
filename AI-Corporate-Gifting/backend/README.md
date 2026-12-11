# Backend API

Source code is prepared; dependencies are intentionally not installed yet.

## Routes
- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/products` (demo JSON catalogue fallback)
- Admin-only product create/update/deactivate routes
- Authenticated `POST /api/orders`, `GET /api/orders/my`
- Admin-only `GET /api/orders` and `PATCH /api/orders/:id/status`
- `POST /api/quote` (illustrative estimate)

## Later setup
1. Copy `.env.example` to `.env` and configure `MONGODB_URI` and a strong `JWT_SECRET`.
2. Run `npm install`.
3. Run `npm run dev`.

Registering the first admin user should be done through a controlled seed/admin process; public registration intentionally creates customer accounts only.
