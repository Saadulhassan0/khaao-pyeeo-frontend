$ErrorActionPreference = "Stop"
$baseUrl = $env:KP_TEST_API
if ($baseUrl -notmatch '^http://127\.0\.0\.1:\d+/api$') { throw "Use a disposable local test API." }

if (-not $env:KP_ADMIN_TOKEN) {throw "Run through npm run powershell in qa."}
$adminHeaders = @{ Authorization = "Bearer $env:KP_ADMIN_TOKEN" }
$catId = $null
try {
    $catBody = @{ name = "Test Category"; description = "For testing" } | ConvertTo-Json -Compress
    $cat = Invoke-RestMethod -Uri "$baseUrl/categories" -Method POST -ContentType "application/json" `
        -Headers $adminHeaders -Body $catBody
    $catId = $cat.category._id
    Write-Host "Category created: $catId" -ForegroundColor Green
} catch {
    Write-Host "Category exists, fetching..." -ForegroundColor Yellow
    $cats = Invoke-RestMethod -Uri "$baseUrl/categories"
    $foundCat = $cats.categories | Where-Object { $_.name -eq "Test Category" } | Select-Object -First 1
    if ($foundCat) {
        $catId = $foundCat._id
        Write-Host "Using existing category: $catId"
    } else {
        Write-Host "Could not create or find Test Category. Stopping." -ForegroundColor Red
        exit 1
    }
}

$foodBody = @{
    name = "Chicken Biryani"
    description = "Test food for price validation"
    price = 500
    category = $catId
    isAvailable = $true
} | ConvertTo-Json -Compress

try {
    $food = Invoke-RestMethod -Uri "$baseUrl/food" -Method POST -ContentType "application/json" `
        -Headers $adminHeaders -Body $foodBody
    Write-Host "Food item created: $($food.item._id)" -ForegroundColor Green
    Write-Host "  name: $($food.item.name)"
    Write-Host "  price: $($food.item.price)"
    Write-Host "  category: $($food.item.category)"
} catch {
    Write-Host "Food item creation failed: $($_.Exception.Message)" -ForegroundColor Yellow
    if ($_.ErrorDetails) { Write-Host "Details: $($_.ErrorDetails.Message)" }
}

Write-Host "`nAll food items in MongoDB:"
$all = Invoke-RestMethod -Uri "$baseUrl/food"
$all.items | ForEach-Object {
    Write-Host "  - $($_.name) | price=$($_.price) | id=$($_.id)"
}
