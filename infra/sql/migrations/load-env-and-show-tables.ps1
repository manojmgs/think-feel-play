param(
  [string]$EnvFile = "${PSScriptRoot}\..\..\..\.env.local-docker",
  [string]$Database = "pequemente",
  [string]$Service = "mariadb",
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

function Test-RootPassword([string]$Pwd) {
  $result = docker compose --profile emulators exec -T $Service mariadb -uroot "-p$Pwd" -e "SELECT 1" 2>&1
  return ($LASTEXITCODE -eq 0)
}

Import-DotEnv -Path $EnvFile

Set-Location (Resolve-Path -LiteralPath "$PSScriptRoot\..\..\..")

if ([string]::IsNullOrWhiteSpace($RootPassword)) {
  $RootPassword = $env:DB_ROOT_PASSWORD
}

if ([string]::IsNullOrWhiteSpace($RootPassword)) {
  throw "Root password not set. Pass -RootPassword or set DB_ROOT_PASSWORD in $EnvFile."
}

if (-not (Test-RootPassword -Pwd $RootPassword)) {
  throw "Root password did not work. If the DB volume was initialized with a different password, reset it: docker compose --profile emulators down -v"
}

$masked = ('*' * [Math]::Min(8, $RootPassword.Length))
Write-Host "Using root password ($masked)" -ForegroundColor Cyan

docker compose --profile emulators exec -T $Service mariadb -uroot "-p$RootPassword" $Database -e "SHOW TABLES"
