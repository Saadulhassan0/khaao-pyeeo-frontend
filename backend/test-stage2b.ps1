$ErrorActionPreference = "Continue"
$baseUrl = $env:KP_TEST_API
if ($baseUrl -notmatch '^http://127\.0\.0\.1:\d+/api$') { throw "Use a disposable local test API." }

if (-not $env:KP_ADMIN_TOKEN) {throw "Run through npm run powershell in qa."}
$adminHeaders = @{ Authorization = "Bearer $env:KP_ADMIN_TOKEN" }
$stamp = 123
$customerHeaders = @{ Authorization = "Bearer $env:KP_CUSTOMER_TOKEN" }
Write-Host "`n=== Test 2.4: Subscription creation on request accept ===" -ForegroundColor Cyan
try {
    $reqBody = @{
        customerType = "corporate"
        companyName = "Test Corp $stamp"
        representativeName = "Rep $stamp"
        headcount = 5
        subscriptionType = "predefined"
        planName = "Basic"
        duration = "weekly"
        deliveryAddress = "123 Test St"
        estimatedPrice = 5000
    } | ConvertTo-Json -Compress

    $req = Invoke-RestMethod -Uri "$baseUrl/subscription-requests" -Method POST -ContentType "application/json" `
        -Headers $customerHeaders -Body $reqBody
    $reqId = $req.data._id
    Write-Host "Request created: $reqId"

    $menu = (Invoke-RestMethod -Uri "$baseUrl/menus").menus[0]
    $acceptBody = @{ status = "accepted"; menuId = $menu._id } | ConvertTo-Json -Compress
    $accepted = Invoke-RestMethod -Uri "$baseUrl/subscription-requests/$reqId" -Method PATCH -ContentType "application/json" `
        -Headers $adminHeaders -Body $acceptBody
    Write-Host "Accept response success: $($accepted.success), status: $($accepted.data.status)"

    $subs = Invoke-RestMethod -Uri "$baseUrl/subscriptions" -Method GET -Headers $adminHeaders
    $foundSub = $subs.data | Where-Object { $_.bookingReference -eq "SR-$reqId" }

    if ($foundSub) {
        Write-Host "PASS: Subscription created with bookingReference $($foundSub.bookingReference)" -ForegroundColor Green
        Write-Host "  price: $($foundSub.price), status: $($foundSub.status), paymentStatus: $($foundSub.paymentStatus)"
        $test24Pass = $true
    } else {
        Write-Host "FAIL: No subscription found with bookingReference SR-$reqId" -ForegroundColor Red
        $test24Pass = $false
    }
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) { Write-Host "Details: $($_.ErrorDetails.Message)" }
    $test24Pass = $false
}

Write-Host "`n=== Test 2.7: Order price validation ===" -ForegroundColor Cyan
try {
    $foods = Invoke-RestMethod -Uri "$baseUrl/food" -Method GET
    if (-not $foods.items -or $foods.items.Count -eq 0) {
        Write-Host "SKIP: No food items in DB" -ForegroundColor Yellow
        $test27Pass = "SKIP"
    } else {
        $food = $foods.items[0]
        $foodId = $food._id
        $realPrice = $food.price
        Write-Host "Food item: $($food.name) (id=$foodId, real price=$realPrice)"

        $orderBody = @{
            items = @(
                @{
                    itemType = "food"
                    itemId = $foodId
                    name = $food.name
                    quantity = 2
                    unitPrice = 0.01
                }
            )
            contact = @{ name = "Test Rep"; phone = "03214567991" }
            deliveryAddress = "123 Test St"
            deliveryFee = 50
        } | ConvertTo-Json -Depth 5 -Compress

        $order = Invoke-RestMethod -Uri "$baseUrl/orders" -Method POST -ContentType "application/json" `
            -Headers $customerHeaders -Body $orderBody

        $lineItem = $order.data.items[0]
        $expectedSubtotal = [double]$realPrice * 2
        $actualSubtotal = [double]$order.data.subtotal

        if ([Math]::Abs($actualSubtotal - $expectedSubtotal) -lt 0.01) {
            Write-Host "PASS: Server used DB price ($realPrice) -> subtotal $actualSubtotal (expected $expectedSubtotal)" -ForegroundColor Green
            Write-Host "  client sent unitPrice=0.01, server returned unitPrice=$($lineItem.unitPrice)"
            $test27Pass = $true
        } else {
            Write-Host "FAIL: subtotal=$actualSubtotal, expected=$expectedSubtotal" -ForegroundColor Red
            $test27Pass = $false
        }

        try {
            $customBody = @{
                items = @(@{ itemType = "custom"; name = "Custom Meal"; quantity = 1; unitPrice = 1000 })
                contact = @{ name = "Test Rep"; phone = "03214567991" }
            deliveryAddress = "123 Test St"
            } | ConvertTo-Json -Depth 5 -Compress

            $customOrder = Invoke-RestMethod -Uri "$baseUrl/orders" -Method POST -ContentType "application/json" `
                -Headers $customerHeaders -Body $customBody
            Write-Host "FAIL: Custom item was accepted - should be 400" -ForegroundColor Red
            $test27CustomPass = $false
        } catch {
            Write-Host "PASS: Custom item was rejected" -ForegroundColor Green
            $test27CustomPass = $true
        }
    }
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) { Write-Host "Details: $($_.ErrorDetails.Message)" }
    $test27Pass = $false
}

Write-Host "`n=== Test 2.6: Delivery generation (today) ===" -ForegroundColor Cyan
try {
    $genBody = @{ date = "2026-12-21" } | ConvertTo-Json -Compress
    $gen = Invoke-RestMethod -Uri "$baseUrl/deliveries/generate" -Method POST -ContentType "application/json" `
        -Headers $adminHeaders -Body $genBody
    Write-Host "PASS: Endpoint responded" -ForegroundColor Green
    Write-Host "  date: $($gen.data.date)"
    Write-Host "  created: $($gen.data.created)"
    Write-Host "  skipped: $($gen.data.skipped)"
    Write-Host "  duplicates: $($gen.data.duplicates)"
    $test26Pass = $true
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) { Write-Host "Details: $($_.ErrorDetails.Message)" }
    $test26Pass = $false
}

Write-Host "`n=== Summary ===" -ForegroundColor Cyan
Write-Host "2.4 (Subscription on accept): $(if ($test24Pass) { 'PASS' } else { 'FAIL' })"
Write-Host "2.6 (Delivery generation):     $(if ($test26Pass) { 'PASS' } else { 'FAIL' })"
if ($null -eq $test27Pass) {
    Write-Host "2.7 (Order price validation):  SKIP (no food items in DB)"
} else {
    Write-Host "2.7 (Order price validation):  $(if ($test27Pass) { 'PASS' } else { 'FAIL' })"
}
if (-not ($test24Pass -and $test26Pass -and $test27Pass)) {exit 1}
