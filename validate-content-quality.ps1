$ErrorActionPreference = "Stop"

Write-Host "Running AI code quality validation..." -ForegroundColor Cyan

$files = Get-ChildItem .\packages\content\src\content-platform -Recurse -File -Include *.ts,*.tsx

if (-not $files) {
  Write-Host "FAIL: No content-platform TypeScript files found." -ForegroundColor Red
  exit 1
}

$forbiddenPatterns = @(
  @{ Name = "ts-ignore"; Pattern = "@ts-ignore" },
  @{ Name = "ts-nocheck"; Pattern = "@ts-nocheck" },
  @{ Name = "TODO"; Pattern = "TODO" },
  @{ Name = "FIXME"; Pattern = "FIXME" },
  @{ Name = "console.log"; Pattern = "console.log(" },
  @{ Name = "debugger"; Pattern = "debugger" },
  @{ Name = "explicit any"; Pattern = ": any" }
)

$failed = $false

foreach ($rule in $forbiddenPatterns) {
  $matches = Select-String -Path $files.FullName -Pattern $rule.Pattern -SimpleMatch
  if ($matches) {
    Write-Host "FAIL: Found forbidden pattern -> $($rule.Name)" -ForegroundColor Red
    $matches | ForEach-Object { Write-Host "  $($_.Path):$($_.LineNumber): $($_.Line.Trim())" -ForegroundColor Yellow }
    $failed = $true
  }
}

$badImports = Select-String -Path $files.FullName -Pattern "from '../\.\./\.\./apps/|from '../\.\./\.\./supabase/|from ""\.\./\.\./\.\./apps/|from ""\.\./\.\./\.\./supabase/" 
if ($badImports) {
  Write-Host "FAIL: Found forbidden cross-boundary imports from apps/ or supabase/." -ForegroundColor Red
  $badImports | ForEach-Object { Write-Host "  $($_.Path):$($_.LineNumber): $($_.Line.Trim())" -ForegroundColor Yellow }
  $failed = $true
}

npx tsc -p .\packages\content\tsconfig.json --noEmit
if ($LASTEXITCODE -ne 0) {
  Write-Host "FAIL: TypeScript validation failed." -ForegroundColor Red
  exit 1
}

if ($failed) {
  Write-Host "FAIL: AI code quality validation failed." -ForegroundColor Red
  exit 1
}

Write-Host "PASS: AI code quality validation passed." -ForegroundColor Green
