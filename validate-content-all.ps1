$ErrorActionPreference = "Stop"

Write-Host "Running ALL content-platform validations..." -ForegroundColor Cyan

.\validate-content.ps1
if ($LASTEXITCODE -ne 0) { exit 1 }

.\validate-content-quality.ps1
if ($LASTEXITCODE -ne 0) { exit 1 }

.\validate-content-architecture.ps1
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "PASS: All content-platform validations passed." -ForegroundColor Green
