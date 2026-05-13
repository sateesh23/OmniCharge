#!/bin/bash
# setup-test-users.sh
# This script creates a test admin and a test user for OmniCharge

API_URL="http://localhost:8080/api/auth"

echo "Waiting for API Gateway to be available at $API_URL..."
while ! curl -s "http://localhost:8080/actuator/health" > /dev/null; do
  sleep 5
  echo -n "."
done
echo "API Gateway is up!"

echo "Creating First Admin User (admin@omnicharge.com / admin123)..."
curl -X POST "$API_URL/register-first-admin" \
     -H "Content-Type: application/json" \
     -d '{
           "fullName": "Test Admin",
           "email": "admin@omnicharge.com",
           "password": "admin123",
           "mobileNumber": "9000000001"
         }'
echo -e "\n"

echo "Creating Standard User (user@omnicharge.com / user123)..."
curl -X POST "$API_URL/register" \
     -H "Content-Type: application/json" \
     -d '{
           "fullName": "Test User",
           "email": "user@omnicharge.com",
           "password": "user123",
           "mobileNumber": "9876543210"
         }'
echo -e "\n"

echo "Test setup complete! You can now log in with:"
echo "Admin: admin@omnicharge.com / admin123"
echo "User: user@omnicharge.com / user123"
