Write-Host ""
Write-Host "=== GPT-5 mini content workflow ===" -ForegroundColor Cyan
Write-Host "1. Open and copy prompt from:" -ForegroundColor Yellow
Write-Host "   .\.github\agents\content-mini.prompt.md"
Write-Host ""
Write-Host "2. Paste it into Copilot / GPT-5 mini."
Write-Host "3. Apply the returned file changes."
Write-Host "4. Run full validation now..."
Write-Host ""

.\validate-content-all.ps1
