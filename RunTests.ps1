# RunTests.ps1 - Build, test, and push all 8 services to SonarQube
# Uses C:\apache-maven\bin\mvn.cmd directly so no system PATH change needed.
# Usage: .\RunTests.ps1

$ErrorActionPreference = "Continue"
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$env:PATH = "C:\Program Files\Java\jdk-21\bin;$env:PATH"
Write-Host "Using JAVA_HOME: $env:JAVA_HOME"
& java -version
& javac -version
$BASE = $PSScriptRoot
$SONAR_URL = "http://localhost:9000"
$SONAR_USER = "admin"
$SONAR_PASS = "admin123"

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

foreach ($svc in $services) {
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Cyan
    Write-Host "  Scanning: $svc" -ForegroundColor Cyan
    Write-Host "=========================================" -ForegroundColor Cyan

    Set-Location -Path "$BASE\$svc"

    $MVN = ".\mvnw.cmd"
    $mvnArgs = @(
        "clean",
        "verify",
        "sonar:sonar",
        "-B",
        "-Dsonar.host.url=$SONAR_URL",
        "-Dsonar.login=$SONAR_USER",
        "-Dsonar.password=$SONAR_PASS",
        "-Dsonar.projectKey=OmniCharge-$svc",
        "-Dsonar.projectName=OmniCharge-$svc",
        "-Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml",
        "-Dsonar.java.coveragePlugin=jacoco",
        "-Dspring.profiles.active=test"
    )

    & $MVN @mvnArgs

    if ($LASTEXITCODE -ne 0) {
        Write-Host "  [FAILED]: $svc" -ForegroundColor Red
        $failed += $svc
    } else {
        Write-Host "  [PASSED]: $svc" -ForegroundColor Green
    }
}

Set-Location -Path $BASE

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
if ($failed.Count -eq 0) {
    Write-Host "  ALL $($services.Count) SERVICES PASSED - Check SonarQube at $SONAR_URL" -ForegroundColor Green
} else {
    Write-Host "  SOME SERVICES FAILED: $($failed -join ', ')" -ForegroundColor Red
    Write-Host "  Others were pushed to SonarQube successfully." -ForegroundColor Green
    Write-Host "  ✅ Others were pushed to SonarQube successfully." -ForegroundColor Green
    Write-Host "=========================================" -ForegroundColor Cyan
    exit 1
}
Write-Host "=========================================" -ForegroundColor Cyan
