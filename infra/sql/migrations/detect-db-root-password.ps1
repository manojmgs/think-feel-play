param(
  [string]$EnvFile = "${PSScriptRoot}\..\..\..\.env.local-docker",
  [string]$Service = "mariadb",
  [string]$Database = "pequemente",
  [string]$RootPassword = ""
)

$ErrorActionPreference = "Stop"

function Import-DotEnv([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) {
    throw "Env file not found: $Path"
  }
  Get-Content -LiteralPath $Path |
    ForEach-Object { $_.Trim() } |
    Where-Object { $_ -and -not $_.StartsWith('#') } |
    ForEach-Object {
      $kv = $_ -split '=', 2
      if ($kv.Length -eq 2) {
        [System.Environment]::SetEnvironmentVariable($kv[0].Trim(), $kv[1].Trim(), 'Process')
      }
    }
}

function Mask([string]$s) {
  if ([string]::IsNullOrWhiteSpace($s)) { return "" }
  return ('*' * [Math]::Min(8, $s.Length))
}

function Ensure-Command([string]$name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    throw "Required command not found on PATH: $name"
  }
}

function Test-ComposeServiceRunning([string]$svc) {
  $id = docker compose --profile emulators ps -q $svc 2>$null
  return -not [string]::IsNullOrWhiteSpace($id)
}

function Test-RootPassword([string]$pwd) {
  $result = docker compose --profile emulators exec -T $Service mariadb -uroot "-p$pwd" -e "SELECT 1" 2>&1
  return ($LASTEXITCODE -eq 0)
}

Ensure-Command docker

Import-DotEnv -Path $EnvFile

Set-Location (Resolve-Path -LiteralPath "$PSScriptRoot\..\..\..")

if (-not (Test-ComposeServiceRunning -svc $Service)) {
  throw "Compose service '$Service' is not running. Start it: docker compose --profile emulators up -d $Service"
}

$passwordCandidates = @()
if (-not [string]::IsNullOrWhiteSpace($RootPassword)) { $passwordCandidates += $RootPassword }
if ($env:DB_ROOT_PASSWORD) { $passwordCandidates += $env:DB_ROOT_PASSWORD }
$passwordCandidates = $passwordCandidates | Select-Object -Unique

if ($passwordCandidates.Count -eq 0) {
  throw "No password candidates. Set DB_ROOT_PASSWORD in $EnvFile or pass -RootPassword."
}

Write-Host "Testing root password candidates against compose service '$Service'..." -ForegroundColor Cyan

foreach ($pwd in $passwordCandidates) {
  Write-Host "- Trying: $(Mask $pwd)" -ForegroundColor DarkGray

  if (Test-RootPassword -pwd $pwd) {
    Write-Host "OK: root password works ($(Mask $pwd))" -ForegroundColor Green
    docker compose --profile emulators exec -T $Service mariadb -uroot "-p$pwd" -e "SHOW DATABASES LIKE '$Database'"
    exit 0
  }
}

Write-Host "FAIL: none of the tested passwords worked." -ForegroundColor Red
Write-Host "Most common cause: DB volume was initialized with an older root password." -ForegroundColor Yellow
Write-Host "Fix (will delete local DB data): docker compose --profile emulators down -v" -ForegroundColor Yellow
exit 1
