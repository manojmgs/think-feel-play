$ErrorActionPreference = 'Stop'
$base = 'http://localhost:3001/api/v1'

function Ensure-UserExists($headers) {
    Write-Output "Ensuring user exists for UID: $($headers['X-Dev-UID'])"
    try {
        $u = Invoke-RestMethod -Uri "$base/users/me" -Method Get -Headers $headers -TimeoutSec 10
        Write-Output "User exists/created: $($u.id) $($u.firebase_uid)"
        return $u
    } catch {
        Write-Error "Failed to ensure user: $_"
        throw $_
    }
}

Write-Output "Checking backend health..."
$healthOk = $false
try {
    $h = Invoke-RestMethod -Uri "http://localhost:3001/health" -Method Get -TimeoutSec 5
    Write-Output "Health (/health): $($h | ConvertTo-Json -Depth 3)"
    $healthOk = $true
} catch {
    Write-Warning "No response from /health, trying /api/v1/health"
    try {
        $h2 = Invoke-RestMethod -Uri "http://localhost:3001/api/v1/health" -Method Get -TimeoutSec 5
        Write-Output "Health (/api/v1/health): $($h2 | ConvertTo-Json -Depth 3)"
        $healthOk = $true
    } catch {
        Write-Warning "Health endpoints not found; continuing but backend may be unavailable."
    }
}

# Ensure teacher user (no profile creation - teacher is a user only)
$teacherHeaders = @{ 'Content-Type' = 'application/json'; 'X-Dev-Bypass' = 'true'; 'X-Dev-UID' = 'dev_user_teacher_001'; 'X-Dev-Email' = 'teacher@local.test'; 'X-Dev-Role' = 'teacher' }
Write-Output "Ensuring teacher user..."
Ensure-UserExists -headers $teacherHeaders

# Create parent user (ensure user exists)
$parentHeaders = @{ 'Content-Type' = 'application/json'; 'X-Dev-Bypass' = 'true'; 'X-Dev-UID' = 'dev_user_parent_001'; 'X-Dev-Email' = 'parent@local.test'; 'X-Dev-Role' = 'parent' }
Write-Output "Ensuring parent user..."
Ensure-UserExists -headers $parentHeaders

# Create two child profiles under parent (age within 3-17) using POST /profiles
$child1 = @{ name = 'Aarav'; age = 6 } | ConvertTo-Json
$child2 = @{ name = 'Maya'; age = 8 } | ConvertTo-Json

Write-Output "Creating child 1 via POST /profiles..."
$c1 = Invoke-RestMethod -Uri "$base/profiles" -Method Post -Headers $parentHeaders -Body $child1 -TimeoutSec 10
Write-Output "Child1 created:`n$($c1 | ConvertTo-Json -Depth 5)"

Write-Output "Creating child 2 via POST /profiles..."
$c2 = Invoke-RestMethod -Uri "$base/profiles" -Method Post -Headers $parentHeaders -Body $child2 -TimeoutSec 10
Write-Output "Child2 created:`n$($c2 | ConvertTo-Json -Depth 5)"

Write-Output 'Seeding complete.'
