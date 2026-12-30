$baseUrl = $env:KP_TEST_API
if ($baseUrl -notmatch '^http://127\.0\.0\.1:\d+/api$') { throw "Use a disposable local test API." }

if (-not $env:KP_ADMIN_TOKEN) {throw "Run through npm run powershell in qa."}
$adminHeaders = @{ Authorization = "Bearer $env:KP_ADMIN_TOKEN" }
$genBody = @{ date = "2026-12-21" } | ConvertTo-Json -Compress
Write-Host "Sending: $genBody"

try {
    $gen = Invoke-RestMethod -Uri "$baseUrl/deliveries/generate" -Method POST -ContentType "application/json" `
        -Headers $adminHeaders -Body $genBody
    Write-Host "SUCCESS" -ForegroundColor Green
    $gen | ConvertTo-Json -Depth 4
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) { Write-Host "Details: $($_.ErrorDetails.Message)" }
}
