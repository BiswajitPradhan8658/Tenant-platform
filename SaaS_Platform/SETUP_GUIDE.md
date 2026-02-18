# SaaS Platform — Setup Guide (Fresh Laptop)

This repo contains:

- `Backend/`: Node.js (Express) API + Prisma + Postgres
- `Frontend/`: Vite + React UI
- `docker-compose.yml`: Postgres (recommended for local dev)

## 0) Prerequisites

Install these first:

- **Git**
- **Node.js LTS** (recommended: 18+)
- **Docker Desktop** (for Postgres)

Verify:

- `node -v`
- `npm -v`
- `docker --version`

## 1) Get the code

If you received a ZIP:

1. Unzip to a folder (avoid very deep paths)
2. Open the repo root (the folder containing `docker-compose.yml`) in VS Code

## 2) Start Postgres (Docker)

From the repo root:

```bash
docker compose up -d
```

Confirm it’s running:

```bash
docker compose ps
```

If Postgres fails to start due to a port conflict, stop the other Postgres service or change the host port in `docker-compose.yml`.

## 3) Backend setup

Open a terminal in `Backend/`:

```bash
cd Backend
npm install
```

### 3.1 Configure environment variables

Create `Backend/.env` and set **at minimum**:

```env
DATABASE_URL="postgresql://postgres:admin123@localhost:5433/saas_db?schema=public"

JWT_SECRET="dev-secret-change-me"
REFRESH_TOKEN_SECRET="dev-refresh-secret-change-me"

# Optional (only required if you use payments)
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
```

Notes:

- If your `docker-compose.yml` uses different credentials/db name/port, update `DATABASE_URL` accordingly.

### 3.2 Run Prisma migrations

Still in `Backend/`:

```bash
npx prisma migrate deploy
npx prisma generate
```

If this is a brand-new DB and you want Prisma to create everything from scratch in dev:

```bash
npx prisma migrate dev
```

### 3.3 Start the backend

```bash
npm run dev
```

## 4) Frontend setup

Open a second terminal in `Frontend/`:

```bash
cd Frontend
npm install
npm run dev
```

Open the URL Vite prints (commonly `http://localhost:5173`).

### 4.1 API base URL

The frontend uses a Vite dev-server proxy so requests to `/api` are forwarded to `http://localhost:3000`.

If you need to point to a different backend URL (or you’re not using the proxy), create `Frontend/.env`:

```env
VITE_API_BASE_URL="http://localhost:3000/api"
```

Then restart `npm run dev`.

## 5) First run / creating an account

1. Go to the Register page
2. Register a new organization + admin user
3. After login, use the sidebar pages

If you see errors like **“Organization ID not found for user”**, it usually means the DB contains a user record without an organization link (often from an older DB state). For a clean demo, reset the DB (fresh volume) and register again.

## 6) Troubleshooting

### Port already in use

- Frontend: change Vite port or stop the process using `5173`
- Backend: change backend port (or stop the process using that port)
- Postgres: stop local Postgres service or change the host port in `docker-compose.yml`

### Prisma can’t connect

- Ensure Postgres is running: `docker compose ps`
- Confirm `DATABASE_URL` matches the compose credentials/port

### Login works but role-based pages redirect

- Clear browser Local Storage (tokens/user) and login again
- Or click Logout and login again
