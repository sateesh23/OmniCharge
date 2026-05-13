# FastBuild.ps1
# Builds all 8 Java microservices natively on the host (bypassing Docker network issues),
# then spins up the Docker containers using pre-compiled JARs.
# Usage: .\FastBuild.ps1

$ErrorActionPreference = "Continue"
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$BASE    = $PSScriptRoot

$services = @(
    "api-gateway",
    "config-server",
    "discovery-server",
    "user-service",
    "operator-service",
    "recharge-service",
    "payment-service",
    "notification-service"
)
$failed = @()

Write-Host "`n=============================================" -ForegroundColor Cyan
Write-Host "  Step 1: Building all JARs locally (skip tests)" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

foreach ($svc in $services) {
    Write-Host "`nBuilding $svc..." -ForegroundColor Yellow
    Set-Location -Path "$BASE\$svc"

    $MVN = ".\mvnw.cmd"
    & $MVN clean package "-Dmaven.test.skip=true" -B --quiet

    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ❌ FAILED: $svc" -ForegroundColor Red
        $failed += $svc
    } else {
        Write-Host "  ✅ OK: $svc" -ForegroundColor Green
    }
}

Set-Location -Path $BASE

Write-Host "`n=============================================" -ForegroundColor Cyan
Write-Host "  Step 1 Summary" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

if ($failed.Count -gt 0) {
    Write-Host "  ⚠️  Maven build FAILED for: $($failed -join ', ')" -ForegroundColor Red
    Write-Host "  Docker build will likely fail for those services." -ForegroundColor Yellow
} else {
    Write-Host "  ✅ All $($services.Count) services built successfully." -ForegroundColor Green
}

Write-Host "`n=============================================" -ForegroundColor Cyan
Write-Host "  Step 2: Spinning up Docker Environment" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

docker-compose up -d --build

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Docker Compose failed. Check the output above." -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ OMNICHARGE DEPLOYED SUCCESSFULLY!" -ForegroundColor Green
