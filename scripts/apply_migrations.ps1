<#
PowerShell migration runner for local/Postgres (Supabase-compatible).

Usage (PowerShell):
  Set the following environment variables or provide them inline before running:
    $env:PGHOST, $env:PGPORT, $env:PGDATABASE, $env:PGUSER, $env:PGPASSWORD

  Then run:
    ./scripts/apply_migrations.ps1

This script will execute all `*.sql` files in `supabase/migrations` in filename sort order.
Be careful: migrations may modify your production database. Prefer running against a staging DB first.
#>

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$migrationsDir = Join-Path $scriptDir "..\supabase\migrations"

if (-not (Test-Path $migrationsDir)) {
    Write-Error "Migrations directory not found: $migrationsDir"
    exit 1
}

# Ensure required env vars exist
$required = @('PGHOST','PGPORT','PGDATABASE','PGUSER','PGPASSWORD')
# Determine which required env vars are missing (null or empty)
$missing = $required | Where-Object { -not [Environment]::GetEnvironmentVariable($_) }
if ($missing) {
    Write-Host "Missing environment variables: $($missing -join ', ')" -ForegroundColor Yellow
    Write-Host "You can set them like this (PowerShell):" -ForegroundColor Cyan
    Write-Host "  $env:PGHOST='db.host.com' ; $env:PGPORT='5432' ; $env:PGDATABASE='postgres' ; $env:PGUSER='postgres' ; $env:PGPASSWORD='secret'" -ForegroundColor Cyan
    Write-Host "Or run the Supabase SQL editor instead. Aborting." -ForegroundColor Red
    exit 1
}

# Check for psql
$psql = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psql) {
    Write-Error "psql not found in PATH. Please install PostgreSQL client tools or use Supabase SQL editor."
    exit 1
}

# Run migrations in filename order
Get-ChildItem -Path $migrationsDir -Filter "*.sql" | Sort-Object Name | ForEach-Object {
    $file = $_.FullName
    Write-Host "Applying migration: $($_.Name)" -ForegroundColor Green
    & psql "host=$($env:PGHOST) port=$($env:PGPORT) dbname=$($env:PGDATABASE) user=$($env:PGUSER) password=$($env:PGPASSWORD)" -f $file
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Migration failed: $($_.Name) (psql exit code $LASTEXITCODE)" -ForegroundColor Red
        exit $LASTEXITCODE
    }
}

Write-Host "All migrations applied successfully." -ForegroundColor Green
