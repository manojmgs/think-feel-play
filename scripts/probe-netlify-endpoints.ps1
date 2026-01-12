$ErrorActionPreference = 'Continue'

$urls = @(
  'http://localhost:8888/.netlify/functions/stripe-publishable-key',
  'http://localhost:8080/.netlify/functions/stripe-publishable-key',
  'http://localhost:8888/.netlify/functions/create-payment-intent',
  'http://localhost:8080/.netlify/functions/create-payment-intent'
)

foreach ($u in $urls) {
  Write-Host "--- $u"
  try {
    $resp = Invoke-WebRequest -UseBasicParsing -Method Get -Uri $u -TimeoutSec 4
    Write-Host "STATUS $($resp.StatusCode)"
    Write-Host $resp.Content
  } catch {
    Write-Host "ERR $($_.Exception.Message)"
  }
}

