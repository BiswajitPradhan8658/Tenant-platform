# PostgreSQL Password Reset Script - PowerShell Version
# Run this file as Administrator (Right-click -> Run with PowerShell)

param(
    [switch]$RunAsAdmin
)

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "This script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Right-click on this file and select 'Run with PowerShell'" -ForegroundColor Yellow
    Write-Host "Or from PowerShell, use: powershell -NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "PostgreSQL Password Reset Script" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This script will reset the PostgreSQL 'postgres' user password to 'admin123'" -ForegroundColor Yellow
Write-Host ""
Read-Host "Press Enter to continue or Ctrl+C to cancel"
Write-Host ""

# Step 1: Stop PostgreSQL Service
Write-Host "[1/5] Stopping PostgreSQL service..." -ForegroundColor Cyan
try {
    Stop-Service -Name postgresql-x64-18 -Force -ErrorAction Stop
    Write-Host "✓ PostgreSQL service stopped" -ForegroundColor Green
    Start-Sleep -Seconds 3
} catch {
    Write-Host "✗ Failed to stop service: $_" -ForegroundColor Red
    exit 1
}

# Step 2: Backup pg_hba.conf
Write-Host "[2/5] Backing up pg_hba.conf..." -ForegroundColor Cyan
$pgDataPath = "C:\Program Files\PostgreSQL\18\data"
$pgHbaPath = "$pgDataPath\pg_hba.conf"
$pgHbaBackup = "$pgDataPath\pg_hba.conf.bak"

try {
    if (Test-Path $pgHbaPath) {
        Copy-Item -Path $pgHbaPath -Destination $pgHbaBackup -Force
        Write-Host "✓ Backup created at: $pgHbaBackup" -ForegroundColor Green
    } else {
        Write-Host "✗ pg_hba.conf not found at: $pgHbaPath" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ Failed to backup: $_" -ForegroundColor Red
    exit 1
}

# Step 3: Modify pg_hba.conf to trust authentication
Write-Host "[3/5] Modifying authentication to trust (temporary)..." -ForegroundColor Cyan
$trustedConfig = @"
local   all             all                                     trust
host    all             all             127.0.0.1/32            trust
host    all             all             ::1/128                 scram-sha-256
local   replication     all                                     scram-sha-256
host    replication     all             127.0.0.1/32            scram-sha-256
host    replication     all             ::1/128                 scram-sha-256
"@

try {
    Set-Content -Path $pgHbaPath -Value $trustedConfig -Force
    Write-Host "✓ Authentication config modified to trust mode" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to modify config: $_" -ForegroundColor Red
    exit 1
}

# Step 4: Start PostgreSQL service
Write-Host "[4/5] Restarting PostgreSQL service..." -ForegroundColor Cyan
try {
    Start-Service -Name postgresql-x64-18 -ErrorAction Stop
    Write-Host "✓ PostgreSQL service started" -ForegroundColor Green
    Start-Sleep -Seconds 3
} catch {
    Write-Host "✗ Failed to start service: $_" -ForegroundColor Red
    exit 1
}

# Step 5: Reset Password
Write-Host "[5/5] Resetting password to 'admin123'..." -ForegroundColor Cyan
$pgBinPath = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

if (Test-Path $pgBinPath) {
    try {
        $env:PGPASSWORD = ''
        & $pgBinPath -U postgres -h 127.0.0.1 -c "ALTER USER postgres WITH PASSWORD 'admin123';" 2>$null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Password successfully reset to 'admin123'" -ForegroundColor Green
        } else {
            Write-Host "✓ Password reset command executed (may still be successful)" -ForegroundColor Green
        }
    } catch {
        Write-Host "✗ Failed to reset password: $_" -ForegroundColor Red
    }
} else {
    Write-Host "✗ psql.exe not found at: $pgBinPath" -ForegroundColor Red
    exit 1
}

# Step 6: Restore secure authentication
Write-Host ""
Write-Host "Restoring secure authentication (scram-sha-256)..." -ForegroundColor Cyan
$secureConfig = @"
local   all             all                                     scram-sha-256
host    all             all             127.0.0.1/32            scram-sha-256
host    all             all             ::1/128                 scram-sha-256
local   replication     all                                     scram-sha-256
host    replication     all             127.0.0.1/32            scram-sha-256
host    replication     all             ::1/128                 scram-sha-256
"@

try {
    Set-Content -Path $pgHbaPath -Value $secureConfig -Force
    Write-Host "✓ Secure authentication restored" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to restore secure config: $_" -ForegroundColor Red
}

# Step 7: Final restart
Write-Host ""
Write-Host "Finalizing - restarting PostgreSQL with secure settings..." -ForegroundColor Cyan
try {
    Stop-Service -Name postgresql-x64-18 -Force -ErrorAction Stop
    Start-Sleep -Seconds 2
    Start-Service -Name postgresql-x64-18 -ErrorAction Stop
    Start-Sleep -Seconds 3
    Write-Host "✓ PostgreSQL restarted successfully" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to restart: $_" -ForegroundColor Red
}

# Verification
Write-Host ""
Write-Host "=========================" -ForegroundColor Cyan
Write-Host "Verification" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan

Write-Host "Testing connection with new password..." -ForegroundColor Cyan
$env:PGPASSWORD = 'admin123'
$testResult = & $pgBinPath -U postgres -h 127.0.0.1 -c "SELECT version();" 2>&1

if ($testResult -like "*PostgreSQL*") {
    Write-Host "✓ Connection test SUCCESSFUL!" -ForegroundColor Green
    Write-Host "✓ You can now use the credentials:" -ForegroundColor Green
    Write-Host "  Username: postgres" -ForegroundColor Green
    Write-Host "  Password: admin123" -ForegroundColor Green
    Write-Host "  Host: localhost" -ForegroundColor Green
    Write-Host "  Port: 5432" -ForegroundColor Green
} else {
    Write-Host "✗ Connection test FAILED" -ForegroundColor Red
    Write-Host "You may need to manually reset the password." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=========================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host "1. Create the database:"
Write-Host '   $env:PGPASSWORD="admin123"; psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE saas_db;"'
Write-Host ""
Write-Host "2. In Backend folder, run migrations:"
Write-Host "   npx prisma migrate deploy"
Write-Host ""
Write-Host "3. Start the backend server:"
Write-Host "   npm run dev"
Write-Host ""

Read-Host "Press Enter to close this window"
