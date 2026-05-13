#!/bin/bash
# RunTests.sh — Jenkins CI/CD: build, test, and push all 8 services to SonarQube
# Maven is bind-mounted from host at /opt/apache-maven

set -e

MVN="/opt/apache-maven/bin/mvn"
BASE_DIR="/workspace"
SONAR_URL="http://omnicharge-sonarqube:9000"

SERVICES=(
    "api-gateway"
    "config-server"
    "discovery-server"
    "user-service"
    "operator-service"
    "recharge-service"
    "payment-service"
    "notification-service"
)

echo "======================================================="
echo "  OMNICHARGE CI/CD PIPELINE — Jenkins Build"
echo "======================================================="

# Verify tools are available
echo "--- Java version ---"
java -version

echo "--- Maven version ---"
$MVN --version

echo "--- Workspace ---"
ls -la "$BASE_DIR"

FAILED=()

for svc in "${SERVICES[@]}"; do
    echo ""
    echo "========================================="
    echo "  Testing + Scanning: $svc"
    echo "========================================="
    cd "$BASE_DIR/$svc"

    $MVN clean verify org.sonarsource.scanner.maven:sonar-maven-plugin:sonar -B \
        -Dsonar.host.url="$SONAR_URL" \
        -Dsonar.login=admin \
        -Dsonar.password=admin123 \
        -Dsonar.projectKey="OmniCharge-$svc" \
        -Dsonar.projectName="OmniCharge-$svc" \
        -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml \
        -Dsonar.java.coveragePlugin=jacoco \
        -Dspring.profiles.active=test \
        -Dmaven.repo.local=/root/.m2/repository \
        && echo "PASSED: $svc" \
        || { echo "FAILED: $svc"; FAILED+=("$svc"); }
done

echo ""
echo "======================================================="
if [ ${#FAILED[@]} -eq 0 ]; then
    echo "  ALL 8 MICROSERVICES PASSED! Build is GREEN! 🚀"
else
    echo "  FAILED SERVICES: ${FAILED[*]}"
    exit 1
fi
echo "======================================================="
