<#
PowerShell helper to set VITE_FIREBASE_* environment variables in Netlify for this site.
Usage: run this script from the repo root in PowerShell.
It will prompt for Netlify site id (or you can press Enter to run `netlify link` interactively).
It requires the Netlify CLI to be installed and you to be logged in (the script will help with that).
#>

Write-Host "=== Netlify env:set helper ===" -ForegroundColor Cyan

function Ensure-NetlifyCLI {
    try {
        $v = & netlify --version 2>$null
        if ($LASTEXITCODE -ne 0) { throw "missing" }
        Write-Host "Netlify CLI found:`n$v" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "Netlify CLI is not installed." -ForegroundColor Yellow
        $install = Read-Host "Install netlify-cli globally now using npm? (Y/n)"
        if ($install -in @('','Y','y')) {
            Write-Host "Installing netlify-cli... this may require admin rights" -ForegroundColor Cyan
            npm i -g netlify-cli
            if ($LASTEXITCODE -eq 0) { Write-Host "Installed netlify-cli." -ForegroundColor Green; return $true }
            Write-Host "Failed to install netlify-cli. Please install it manually and re-run this script." -ForegroundColor Red
            return $false
        }
        return $false
    }
}

function Ensure-LoggedIn {
    # `netlify status` is not a stable command across versions; use whoami
    try {
        $who = & netlify whoami 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Already logged in to Netlify:`n$who" -ForegroundColor Green
            return $true
        }
    } catch { }
    Write-Host "You are not logged in to Netlify." -ForegroundColor Yellow
    $login = Read-Host "Open browser and login now? (Y/n)"
    if ($login -in @('','Y','y')) {
        netlify login
        if ($LASTEXITCODE -eq 0) { Write-Host "Login successful." -ForegroundColor Green; return $true }
        Write-Host "Login failed or was cancelled. Please run 'netlify login' manually and re-run this script." -ForegroundColor Red
        return $false
    }
    return $false
}

if (-not (Ensure-NetlifyCLI)) { exit 1 }
if (-not (Ensure-LoggedIn)) { exit 1 }

# Ask for a site id or link interactively
$siteId = Read-Host "Enter Netlify Site ID (leave blank to run 'netlify link' interactively)"
if ([string]::IsNullOrWhiteSpace($siteId)) {
    Write-Host "Running 'netlify link' to connect this folder to a site (follow prompts)..." -ForegroundColor Cyan
    netlify link
    if ($LASTEXITCODE -ne 0) { Write-Host "netlify link failed or was cancelled. Please re-run and provide a Site ID if you prefer." -ForegroundColor Red }
}

# The env var names to set
$vars = @(
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID'
)

Write-Host "\nWill set the following Netlify environment variables:" -ForegroundColor Cyan
$vars | ForEach-Object { Write-Host " - $_" }

foreach ($name in $vars) {
    $val = Read-Host "Enter value for $name (leave blank to skip)"
    if (-not [string]::IsNullOrWhiteSpace($val)) {
        if ([string]::IsNullOrWhiteSpace($siteId)) {
            Write-Host "Setting $name on the currently linked site..." -ForegroundColor Cyan
            netlify env:set $name "$val"
        } else {
            Write-Host "Setting $name for site $siteId..." -ForegroundColor Cyan
            netlify env:set $name "$val" --site $siteId
        }
        if ($LASTEXITCODE -eq 0) { Write-Host "Set $name" -ForegroundColor Green }
        else { Write-Host "Failed to set $name" -ForegroundColor Red }
    } else {
        Write-Host "Skipped $name" -ForegroundColor Yellow
    }
}

# Show the env list
Write-Host "\nCurrent environment variables for the site:" -ForegroundColor Cyan
if ([string]::IsNullOrWhiteSpace($siteId)) { netlify env:list } else { netlify env:list --site $siteId }

# Optionally trigger a deploy
$deploy = Read-Host "Do you want to trigger a production deploy now using the local 'apps/web/dist' folder? (You will need to have run 'npm run build' beforehand) (y/N)"
if ($deploy -in @('Y','y')) {
    if (-not (Test-Path -Path "apps\web\dist\index.html")) {
        Write-Host "apps/web/dist/ not found. Running 'npm run build' now..." -ForegroundColor Cyan
        npm run build
        if ($LASTEXITCODE -ne 0) { Write-Host "Build failed. Aborting deploy." -ForegroundColor Red; exit 1 }
    }
    if ([string]::IsNullOrWhiteSpace($siteId)) { netlify deploy --prod --dir=apps/web/dist } else { netlify deploy --prod --dir=apps/web/dist --site $siteId }
    if ($LASTEXITCODE -eq 0) { Write-Host "Deploy succeeded." -ForegroundColor Green } else { Write-Host "Deploy failed." -ForegroundColor Red }
}

Write-Host "Done. The VITE_FIREBASE_* variables have been set (or skipped) as requested." -ForegroundColor Cyan

