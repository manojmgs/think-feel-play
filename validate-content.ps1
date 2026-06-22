Write-Host "Running content package TypeScript validation..." -ForegroundColor Cyan
npx tsc -p .\packages\content\tsconfig.json --noEmit

if ($LASTEXITCODE -ne 0) {
  Write-Host "FAIL: TypeScript validation failed." -ForegroundColor Red
  exit 1
}

Write-Host "PASS: TypeScript validation passed." -ForegroundColor Green
