# scripts/start-local.ps1
param(
  [switch]$WithEmulators,
  [switch]$ResetDb
)

if ($ResetDb) {
  Write-Host "Running reset + migrate workflow..." -ForegroundColor Cyan
  powershell -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\dev-reset-and-migrate.ps1"
  exit $LASTEXITCODE
}

if ($WithEmulators) {
  Write-Host "Starting compose with emulators profile..."
  $env:COMPOSE_PROFILES = 'emulators'
  docker compose up -d --build
  Remove-Item Env:COMPOSE_PROFILES
} else {
  Write-Host "Starting compose (default profiles)..."
  docker compose up -d --build
}
