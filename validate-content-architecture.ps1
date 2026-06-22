$ErrorActionPreference = "Stop"

Write-Host "Running content-platform architecture validation..." -ForegroundColor Cyan

$failed = $false
$cpRoot = ".\packages\content\src\content-platform"

if (-not (Test-Path $cpRoot)) {
  Write-Host "FAIL: content-platform folder not found." -ForegroundColor Red
  exit 1
}

$files = Get-ChildItem $cpRoot -Recurse -File -Include *.ts,*.tsx

if (-not $files) {
  Write-Host "FAIL: No TypeScript files found in content-platform." -ForegroundColor Red
  exit 1
}

# Rule 1: only repository file may import @supabase/supabase-js
$badSupabaseImports = Select-String -Path $files.FullName -Pattern '@supabase/supabase-js' -SimpleMatch | Where-Object {
  $_.Path -notlike '*supabase-content-repository.ts'
}
if ($badSupabaseImports) {
  Write-Host "FAIL: Only supabase-content-repository.ts may import @supabase/supabase-js." -ForegroundColor Red
  $badSupabaseImports | ForEach-Object {
    Write-Host "  $($_.Path):$($_.LineNumber): $($_.Line.Trim())" -ForegroundColor Yellow
  }
  $failed = $true
}

# Rule 2: lifecycle service must not depend on Supabase client directly
$badLifecycleImports = Select-String -Path .\packages\content\src\content-platform\content-lifecycle-service.ts -Pattern '@supabase/supabase-js' -SimpleMatch -ErrorAction SilentlyContinue
if ($badLifecycleImports) {
  Write-Host "FAIL: content-lifecycle-service.ts must not import @supabase/supabase-js." -ForegroundColor Red
  $badLifecycleImports | ForEach-Object {
    Write-Host "  $($_.Path):$($_.LineNumber): $($_.Line.Trim())" -ForegroundColor Yellow
  }
  $failed = $true
}

# Rule 3: no forbidden RELATIVE imports to apps/* or supabase/*
$relativeImports = Select-String -Path $files.FullName -Pattern 'from\s+\./|\.\./'
$badBoundaryImports = $relativeImports | Where-Object {
  $_.Line -match '(apps/|supabase/)'
}
if ($badBoundaryImports) {
  Write-Host "FAIL: Found forbidden relative imports from apps/* or supabase/*." -ForegroundColor Red
  $badBoundaryImports | ForEach-Object {
    Write-Host "  $($_.Path):$($_.LineNumber): $($_.Line.Trim())" -ForegroundColor Yellow
  }
  $failed = $true
}

# Rule 4: root package index must export content-platform
$rootIndex = ".\packages\content\src\index.ts"
if (-not (Test-Path $rootIndex)) {
  Write-Host "FAIL: root index.ts not found." -ForegroundColor Red
  $failed = $true
}
else {
  $rootIndexContent = Get-Content $rootIndex -Raw
  if (
    (-not $rootIndexContent.Contains("export * from './content-platform';")) -and
    (-not $rootIndexContent.Contains('export * from "./content-platform";'))
  ) {
    Write-Host "FAIL: packages/content/src/index.ts must export ./content-platform." -ForegroundColor Red
    $failed = $true
  }
}

# Rule 5: content-platform index must export key modules
$cpIndex = ".\packages\content\src\content-platform\index.ts"
$requiredExports = @(
  "content-envelope",
  "db-types",
  "content-mappers",
  "content-repository",
  "supabase-content-repository",
  "content-lifecycle-service"
)

if (-not (Test-Path $cpIndex)) {
  Write-Host "FAIL: content-platform/index.ts not found." -ForegroundColor Red
  $failed = $true
}
else {
  $cpIndexContent = Get-Content $cpIndex -Raw
  foreach ($required in $requiredExports) {
    $singleQuoted = "export * from './$required';"
    $doubleQuoted = "export * from ""./$required"";"
    if ((-not $cpIndexContent.Contains($singleQuoted)) -and (-not $cpIndexContent.Contains($doubleQuoted))) {
      Write-Host "FAIL: content-platform/index.ts missing export ./$required" -ForegroundColor Red
      $failed = $true
    }
  }
}

if ($failed) {
  Write-Host "FAIL: Architecture validation failed." -ForegroundColor Red
  exit 1
}

Write-Host "PASS: Architecture validation passed." -ForegroundColor Green
