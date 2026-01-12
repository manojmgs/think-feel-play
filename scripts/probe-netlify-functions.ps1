$ErrorActionPreference = 'Continue'

Write-Host '--- GET http://localhost:8080/.netlify/functions/stripe-publishable-key'
try {
  $r = Invoke-WebRequest -UseBasicParsing -Method Get -Uri 'http://localhost:8080/.netlify/functions/stripe-publishable-key' -TimeoutSec 5
  Write-Host "STATUS $($r.StatusCode)"
  Write-Host $r.Content
} catch {
  Write-Host "ERR $($_.Exception.Message)"
  if ($_.ErrorDetails -and $_.ErrorDetails.Message) { Write-Host $_.ErrorDetails.Message }
}

Write-Host '--- POST http://localhost:8080/.netlify/functions/create-payment-intent'
try {
  $body = '{"amount":9.99,"currency":"usd"}'
  $r = Invoke-WebRequest -UseBasicParsing -Method Post -Uri 'http://localhost:8080/.netlify/functions/create-payment-intent' -ContentType 'application/json' -Body $body -TimeoutSec 8
  Write-Host "STATUS $($r.StatusCode)"
  Write-Host $r.Content
} catch {
  Write-Host "ERR $($_.Exception.Message)"
  if ($_.ErrorDetails -and $_.ErrorDetails.Message) { Write-Host $_.ErrorDetails.Message }
}

Write-Host '--- POST http://localhost:8888/.netlify/functions/create-payment-intent (direct)'
try {
  $body = '{"amount":9.99,"currency":"usd"}'
  $r = Invoke-WebRequest -UseBasicParsing -Method Post -Uri 'http://localhost:8888/.netlify/functions/create-payment-intent' -ContentType 'application/json' -Body $body -TimeoutSec 8
  Write-Host "STATUS $($r.StatusCode)"
  Write-Host $r.Content
} catch {
  Write-Host "ERR $($_.Exception.Message)"
  if ($_.ErrorDetails -and $_.ErrorDetails.Message) { Write-Host $_.ErrorDetails.Message }
}

