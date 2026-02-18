@echo off
REM PostgreSQL Password Reset Script for Windows
REM Run this file as Administrator

echo.
echo ============================================
echo PostgreSQL Password Reset Script
echo ============================================
echo.
echo This script will reset the PostgreSQL "postgres" user password to "admin123"
echo.
pause
echo Starting...
echo.

REM Step 1: Stop PostgreSQL Service
echo [Step 1/4] Stopping PostgreSQL service...
sc stop postgresql-x64-18
timeout /t 3

REM Step 2: Backup pg_hba.conf
echo [Step 2/4] Backing up pg_hba.conf...
copy "C:\Program Files\PostgreSQL\18\data\pg_hba.conf" "C:\Program Files\PostgreSQL\18\data\pg_hba.conf.bak"

REM Step 3: Modify pg_hba.conf to use trust authentication temporarily
echo [Step 3/4] Modifying authentication configuration...
(
    echo local   all             all                                     trust
    echo host    all             all             127.0.0.1/32            trust
    echo host    all             all             ::1/128                 scram-sha-256
    echo local   replication     all                                     scram-sha-256
    echo host    replication     all             127.0.0.1/32            scram-sha-256
    echo host    replication     all             ::1/128                 scram-sha-256
) > "C:\Program Files\PostgreSQL\18\data\pg_hba.conf.new"

move /Y "C:\Program Files\PostgreSQL\18\data\pg_hba.conf.new" "C:\Program Files\PostgreSQL\18\data\pg_hba.conf"

REM Step 4: Start PostgreSQL service
echo [Step 4/4] Restarting PostgreSQL service...
sc start postgresql-x64-18
timeout /t 3

echo.
echo Now running password reset command...
echo.

REM Set password using psql with trust authentication (no password required)
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h 127.0.0.1 -c "ALTER USER postgres WITH PASSWORD 'admin123';"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✓ Password reset successfully to "admin123"
    echo.
) else (
    echo.
    echo ✗ Failed to reset password
    echo.
)

REM Restore scram-sha-256 authentication
echo Restoring secure authentication method...
(
    echo local   all             all                                     scram-sha-256
    echo host    all             all             127.0.0.1/32            scram-sha-256
    echo host    all             all             ::1/128                 scram-sha-256
    echo local   replication     all                                     scram-sha-256
    echo host    replication     all             127.0.0.1/32            scram-sha-256
    echo host    replication     all             ::1/128                 scram-sha-256
) > "C:\Program Files\PostgreSQL\18\data\pg_hba.conf.new"

move /Y "C:\Program Files\PostgreSQL\18\data\pg_hba.conf.new" "C:\Program Files\PostgreSQL\18\data\pg_hba.conf"

REM Restart one more time to apply the secure configuration
sc stop postgresql-x64-18
timeout /t 2
sc start postgresql-x64-18
timeout /t 3

echo.
echo ✓ PostgreSQL configuration restored
echo ✓ Password is now set to "admin123" with secure authentication
echo.
pause
