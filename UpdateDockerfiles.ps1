# UpdateDockerfiles.ps1
# Regenerates the Dockerfile for every microservice.
# Usage: .\UpdateDockerfiles.ps1

$BASE = $PSScriptRoot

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

foreach ($svc in $services) {
    $port = switch ($svc) {
        "api-gateway"          { 8080 }
        "user-service"         { 8081 }
        "operator-service"     { 8082 }
        "recharge-service"     { 8083 }
        "notification-service" { 8084 }
        "payment-service"      { 8085 }
        "discovery-server"     { 8761 }
        "config-server"        { 8888 }
        default                { 8080 }
    }

    $dockerfileContent = @"
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Copy the locally compiled JAR (produced by FastBuild.ps1 or mvn package)
COPY target/*.jar app.jar

EXPOSE $port

ENTRYPOINT ["java", "-jar", "app.jar"]
"@

    $filePath = "$BASE\$svc\Dockerfile"
    Set-Content -Path $filePath -Value $dockerfileContent -Encoding UTF8
    Write-Host "✅ Updated: $filePath" -ForegroundColor Green
}

Write-Host "`nAll $($services.Count) Dockerfiles updated." -ForegroundColor Cyan
