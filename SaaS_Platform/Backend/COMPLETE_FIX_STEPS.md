# Complete Database Fix Guide - SaaS Platform

## Quick Option (Docker Postgres)

If you already have a local PostgreSQL installed, it may be using port `5432`.
This repo includes a Docker Postgres option that avoids conflicts by exposing Postgres on host port `5433`.

1. From the repo root:
   ```bash
   docker compose up -d
   ```
2. Ensure Backend `.env` uses:
   ```
   DATABASE_URL="postgresql://postgres:admin123@127.0.0.1:5433/saas_db"
   ```
3. Run migrations:
   ```bash
   cd Backend
   npm run prisma:migrate:deploy
   npm run prisma:generate
   npm run db:test
   ```

If you prefer using your local PostgreSQL installation on `5432`, follow the steps below.

## 🔍 Problem Summary

The PostgreSQL database connection is failing because the password in `.env` doesn't match the PostgreSQL installation.

```
Error: Authentication failed against database server at `localhost`
The provided database credentials for `postgres` are not valid.
Current DATABASE_URL: postgresql://postgres:admin123@localhost:5432/saas_db
```

---

## ✅ Solution: Complete Setup

### **IMPORTANT FIRST STEP: Check Your PostgreSQL Password**

When you installed PostgreSQL 18, you set a password for the `postgres` user. You need to:

**Option A: Remember Your Password?**

- If you remember the password you set during installation, skip to ["Quick Fix"](#quick-fix) section
- Update the password in `.env` file instead of resetting it

**Option B: Don't Remember Your Password?**

- Follow the ["Reset Password"](#reset-password) section below

---

## Quick Fix

If you know your PostgreSQL password, do this:

1. Open `.env` file in Backend folder:

   ```
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/saas_db"
   ```

2. Replace `admin123` with your actual password

3. Skip to ["Step 3: Create Database"](#step-3-create-database)

---

## Reset Password

If you don't remember your password, follow these steps:

### **Step 1: Run the Reset Script**

A script has been created for you: `reset-postgres-password.bat`

1. **Right-click** on `Backend\reset-postgres-password.bat`
2. Select **"Run as administrator"**
3. Wait for the script to complete (it will show ✓ and pause)
4. Press any key when done

The script will:

- Stop PostgreSQL service
- Modify authentication temporarily
- Reset password to `admin123`
- Restore secure authentication
- Restart PostgreSQL

### **Step 2: Verify Password Reset**

Open PowerShell in Backend folder and run:

```powershell
$env:PGPASSWORD='admin123'; psql -U postgres -h 127.0.0.1 -c "SELECT version();"
```

Expected output:

```
PostgreSQL 18.2
```

If this works, your password is now `admin123` ✓

---

## Step 3: Create Database

### Command:

```powershell
$env:PGPASSWORD='admin123'; psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE saas_db;"
```

Expected output:

```
CREATE DATABASE
```

If you get error `"Database "saas_db" already exists"`, that's fine - skip to next step.

---

## Step 4: Verify Database Exists

```powershell
$env:PGPASSWORD='admin123'; psql -U postgres -h 127.0.0.1 -d saas_db -c "SELECT version();"
```

Expected output:

```
PostgreSQL 18.2
```

---

## Step 5: Run Database Migrations

```powershell
cd Backend
npm install
npx prisma migrate deploy
npx prisma generate
```

Expected output:

```
Prisma schema loaded from src\prisma\schema.prisma
Datasource "db": PostgreSQL database "saas_db"...
Migration applied successfully
Generated Prisma Client (v5.22.0)
```

---

## Step 6: Test Connection

Run the test script we created:

```powershell
node test-db-connection.js
```

Expected output:

```
✓ Connection successful!
Version: PostgreSQL 18.2
```

---

## Step 7: Start Backend Server

```powershell
npm run dev
```

Expected output:

```
Server is running on port 3000
DB Connected
```

---

## Step 8: Start Frontend (in separate terminal)

```powershell
cd Frontend
npm install
npm run dev
```

Server will run on: http://localhost:5173

---

## 🧪 Test & Verify

Go to: http://localhost:5173/register

Fill in test data:

- **First Name:** John
- **Last Name:** Doe
- **Email:** john@example.com
- **Password:** Test@123456
- **Org Name:** TestCorp

Click Register. You should see:

- ✓ "Account created successfully!"
- ✓ Redirect to email verification page

---

## ❌ Troubleshooting

### "Password authentication failed" Error

**Solution:** The password is still not correct. Run `reset-postgres-password.bat` again as Administrator.

### "Cannot connect to server" Error

Check PostgreSQL is running:

```powershell
Get-Service postgresql-x64-18 | Select-Object Status
```

Should show: `Status: Running`

If not running, start it:

```powershell
Start-Service postgresql-x64-18
```

### "Database does not exist" Error

Make sure you ran:

```powershell
$env:PGPASSWORD='admin123'; psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE saas_db;"
```

### "Migrations failed" Error

Check database is accessible:

```powershell
node test-db-connection.js
```

If that fails, the earlier steps didn't work - start over from Step 1.

### Still Having Issues?

1. Verify PostgreSQL is running: `Get-Service postgresql-x64-18`
2. Verify database exists: `$env:PGPASSWORD='admin123'; psql -U postgres -h 127.0.0.1 -l`
3. Check .env file has correct DATABASE_URL
4. Run `npm install` in Backend folder to ensure all packages are installed

---

## Files in This Guide

- **reset-postgres-password.bat** - Script to reset PostgreSQL password (run as Admin)
- **test-db-connection.js** - Script to test database connection
- **POSTGRES_FIX_GUIDE.md** - Detailed technical guide
- **QUICK_SETUP.md** (existing) - General setup guide
- **DATABASE_SETUP.md** (existing) - Database setup documentation

---

## Summary of What's Happening

1. PostgreSQL 18 is installed and running ✓
2. Database credentials don't match ✗ → **Resetting password to `admin123`**
3. Database `saas_db` doesn't exist ✗ → **Creating database**
4. Database migrations haven't been run ✗ → **Running Prisma migrations**
5. Backend server needs to start ✗ → **Starting with `npm run dev`**
6. Frontend server needs to start ✗ → **Starting with `npm run dev`**

After all steps, your SaaS platform will be fully functional!
