# scripts/dev-reset-and-migrate.ps1
# One-shot local reset: rebuild emulators stack, re-init DB, then apply SQL migrations.

param(
  [switch]$SkipReset,
  [switch]$SkipMigrations,
  [int]$DbTimeoutSeconds = 120,
  [int]$FirebaseTimeoutSeconds = 90
)

$ErrorActionPreference = "Stop"

function Wait-ForMariaDb([int]$TimeoutSeconds) {
  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    $cid = (docker compose --profile emulators ps -q mariadb 2>$null)
    if ($cid) {
      $health = (docker inspect -f "{{.State.Health.Status}}" $cid 2>$null)
      if ($health -eq 'healthy') {
        Write-Host "MariaDB is healthy." -ForegroundColor Green
        return
      }
    }
    Start-Sleep -Seconds 2
  }
  throw "Timed out waiting for MariaDB health after ${TimeoutSeconds}s"
}

function Wait-ForFirebaseUi([int]$TimeoutSeconds) {
  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    try {
      $r = Invoke-WebRequest -UseBasicParsing -Method GET -Uri "http://localhost:4000" -TimeoutSec 3
      if ($r.StatusCode -ge 200 -and $r.StatusCode -lt 500) {
        Write-Host "Firebase UI is reachable." -ForegroundColor Green
        return
      }
    } catch {
      # ignore and retry
    }
    Start-Sleep -Seconds 2
  }
  throw "Timed out waiting for Firebase UI after ${TimeoutSeconds}s"
}

Set-Location (Resolve-Path -LiteralPath "$PSScriptRoot\..")

if (-not (Test-Path -LiteralPath ".env.local-docker")) {
  throw ".env.local-docker not found at repo root. Create it by copying .env.local.example or existing guidance."
}

Write-Host "Loading .env.local-docker into current process..." -ForegroundColor Cyan
Get-Content -LiteralPath ".env.local-docker" |
  ForEach-Object { $_.Trim() } |
  Where-Object { $_ -and -not $_.StartsWith('#') } |
  ForEach-Object {
    $kv = $_ -split '=', 2
    if ($kv.Length -eq 2) {
      [System.Environment]::SetEnvironmentVariable($kv[0].Trim(), $kv[1].Trim(), 'Process')
    }
  }

if ([string]::IsNullOrWhiteSpace($env:DB_ROOT_PASSWORD)) {
  throw "DB_ROOT_PASSWORD missing in .env.local-docker"
}
if ([string]::IsNullOrWhiteSpace($env:DB_PASSWORD)) {
  throw "DB_PASSWORD missing in .env.local-docker"
}

if (-not $SkipReset) {
  Write-Host "Resetting local stack (this deletes MariaDB volume)..." -ForegroundColor Yellow
  docker compose --profile emulators down -v
  docker compose --profile emulators up -d --build
}

Wait-ForMariaDb -TimeoutSeconds $DbTimeoutSeconds
Wait-ForFirebaseUi -TimeoutSeconds $FirebaseTimeoutSeconds

Write-Host "Verifying DB root access..." -ForegroundColor Cyan
powershell -NoProfile -ExecutionPolicy Bypass -File .\infra\sql\migrations\detect-db-root-password.ps1

Write-Host "Current tables:" -ForegroundColor Cyan
powershell -NoProfile -ExecutionPolicy Bypass -File .\infra\sql\migrations\load-env-and-show-tables.ps1

if (-not $SkipMigrations) {
  Write-Host "Applying SQL migrations..." -ForegroundColor Cyan
  powershell -NoProfile -ExecutionPolicy Bypass -File .\infra\sql\migrations\apply-migrations.ps1
}

Write-Host "Done." -ForegroundColor Green

