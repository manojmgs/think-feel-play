param(
  [string]$Service = "mariadb",
  [string]$Database = "pequemente",
  [string]$RootPassword = $(if ($env:DB_ROOT_PASSWORD) { $env:DB_ROOT_PASSWORD } else { "" })
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($RootPassword)) {
  throw "RootPassword not provided. Pass -RootPassword or set DB_ROOT_PASSWORD in your environment (.env.local-docker)."
}

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$migrations = Get-ChildItem -LiteralPath $here -Filter "*.sql" | Sort-Object Name

if ($migrations.Count -eq 0) {
  Write-Host "No .sql migrations found in $here" -ForegroundColor Yellow
  exit 0
}

Write-Host "Applying $($migrations.Count) migrations to service '$Service', db '$Database'..." -ForegroundColor Cyan

foreach ($m in $migrations) {
  Write-Host ("`n==> {0}" -f $m.Name) -ForegroundColor Green

  # Pipe SQL file content into mariadb via docker compose exec
  Get-Content -LiteralPath $m.FullName -Raw |
    docker compose --profile emulators exec -T $Service mariadb -uroot "-p$RootPassword" $Database

  if ($LASTEXITCODE -ne 0) {
    throw "Migration failed: $($m.Name)"
  }
}

Write-Host "`nAll migrations applied." -ForegroundColor Cyan
