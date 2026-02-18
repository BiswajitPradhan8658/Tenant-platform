# PostgreSQL Database Setup & Fix Guide

## Quick Option (Docker Postgres)

If you have a local PostgreSQL already running on port `5432`, you can use the included Docker Postgres instead.
It exposes Postgres on host port `5433` to avoid port conflicts.

1. From the repo root:

```bash
docker compose up -d
```

2. Use this in `Backend/.env`:

```
DATABASE_URL="postgresql://postgres:admin123@127.0.0.1:5433/saas_db"
```

3. Apply migrations:

```bash
cd Backend
npm run prisma:migrate:deploy
npm run prisma:generate
npm run db:test
```

If you prefer using your local PostgreSQL installation on `5432`, continue with the options below.

## Current Status

✓ PostgreSQL 18.2 is installed and running
✗ Database connection is failing due to authentication error
✗ Database `saas_db` does not exist yet

## Problem Identified

The `.env` file has:

```
DATABASE_URL="postgresql://postgres:admin123@localhost:5432/saas_db"
```

But the PostgreSQL `postgres` user password is not `admin123`. This is causing connection failures.

## Solution Options

### Option 1: Fix PostgreSQL Password (RECOMMENDED)

If you remember the password you set during PostgreSQL installation:

1. Use that password in the `.env` file
2. OR reset it using these steps:

#### Reset PostgreSQL Password on Windows

**Step A: Stop PostgreSQL Service**

```powershell
Stop-Service postgresql-x64-18
```

**Step B: Backup pg_hba.conf**

```powershell
Copy-Item "C:\Program Files\PostgreSQL\18\data\pg_hba.conf" "C:\Program Files\PostgreSQL\18\data\pg_hba.conf.bak"
```

**Step C: Modify Authentication (Windows Only)**
Edit: `C:\Program Files\PostgreSQL\18\data\pg_hba.conf`

Find this line (usually near line 82):

```
host    all             all             127.0.0.1/32            scram-sha-256
```

Change it to (temporarily):

```
host    all             all             127.0.0.1/32            trust
```

Save the file.

**Step D: Restart PostgreSQL**

```powershell
Start-Service postgresql-x64-18
```

**Step E: Reset Password Using psql (No Password Needed Now)**

```powershell
$env:PGPASSWORD=''; psql -U postgres -h 127.0.0.1 -c "ALTER USER postgres WITH PASSWORD 'admin123';"
```

**Step F: Restore Original Authentication**
Edit `C:\Program Files\PostgreSQL\18\data\pg_hba.conf` again:

Change back from:

```
host    all             all             127.0.0.1/32            trust
```

To:

```
host    all             all             127.0.0.1/32            scram-sha-256
```

**Step G: Reload PostgreSQL Configuration**

```powershell
Stop-Service postgresql-x64-18
Start-Service postgresql-x64-18
```

### Option 2: Use Your Existing PostgreSQL Password

1. Find what password you set during installation
2. Update `.env` file with the correct password:

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/saas_db"
```

## After Fixing Password

### Create Database

```powershell
$env:PGPASSWORD='admin123'; psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE saas_db;"
```

### Verify Connection

```powershell
$env:PGPASSWORD='admin123'; psql -U postgres -h 127.0.0.1 -d saas_db -c "SELECT version();"
```

### Run Prisma Migrations

```powershell
cd Backend
npx prisma migrate deploy
npx prisma generate
```

Expected output:

```
Prisma schema loaded from src\prisma\schema.prisma
Datasource "db": PostgreSQL database "saas_db"
5 migrations executed successfully
Generated Prisma Client (v5.22.0)
```

### Start Backend Server

```powershell
npm run dev
```

Expected output:

```
Server is running on port 3000
```

## Troubleshooting

### If password reset fails

- Make sure PostgreSQL service is actually stopped before modifying pg_hba.conf
- Make sure you have admin rights to edit the file
- Try restarting Windows if issues persist

### If connection still fails after reset

Check if PostgreSQL is listening on the correct port:

```powershell
netstat -ano | Select-String 5432
```

You should see PostgreSQL listening on port 5432.
