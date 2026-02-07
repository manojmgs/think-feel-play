# scripts/start-local.ps1
param(
  [switch]$WithEmulators
)

if ($WithEmulators) {
  Write-Host "Starting compose with emulators profile..."
  $env:COMPOSE_PROFILES = 'emulators'
  docker compose up -d --build
  Remove-Item Env:COMPOSE_PROFILES
} else {
  Write-Host "Starting compose (default profiles)..."
  docker compose up -d --build
}
