# setup-test-users.ps1
# This script creates a test admin and a test user for OmniCharge

$ApiUrl = "http://localhost:8080/api/auth"

Write-Host "Waiting for API Gateway to be available at $ApiUrl..."
$ready = $false
while (-not $ready) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8080/actuator/health" -Method Get -ErrorAction Stop
        $ready = $true
    } catch {
        Start-Sleep -Seconds 5
        Write-Host -NoNewline "."
    }
}
Write-Host "`nAPI Gateway is up!"

Write-Host "Creating First Admin User (admin@omnicharge.com / admin123)..."
$adminBody = @{
    fullName = "Test Admin"
    email = "admin@omnicharge.com"
    password = "admin123"
    mobileNumber = "9000000001"
} | ConvertTo-Json
try {
    Invoke-RestMethod -Uri "$ApiUrl/register-first-admin" -Method Post -Body $adminBody -ContentType "application/json"
    Write-Host "Admin user created successfully."
} catch {
    Write-Host "Admin user might already exist or request failed: $_"
}

Write-Host "`nCreating Standard User (user@omnicharge.com / user123)..."
$userBody = @{
    fullName = "Test User"
    email = "user@omnicharge.com"
    password = "user123"
    mobileNumber = "9876543210"
} | ConvertTo-Json
try {
    Invoke-RestMethod -Uri "$ApiUrl/register" -Method Post -Body $userBody -ContentType "application/json"
    Write-Host "Standard user created successfully."
} catch {
    Write-Host "User might already exist or request failed: $_"
}

Write-Host "`nTest setup complete! You can now log in with:"
Write-Host "Admin: admin@omnicharge.com / admin123"
Write-Host "User: user@omnicharge.com / user123"
