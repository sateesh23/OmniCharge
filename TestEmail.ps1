$yourEmail = "bigthingstakestime@gmail.com"

# The exact JSON structure NotificationListener expects from RabbitMQ
$payload = "{`"userId`":1,`"mobileNumber`":`"9876543210`",`"message`":`"SUCCESS! Your OmniCharge email configuration is working perfectly. You bypassed the entire payment flow directly!🚀`",`"type`":`"EMAIL`",`"email`":`"$yourEmail`"}"

# RabbitMQ API payload structure
$body = @{
    properties       = @{ content_type = "application/json" }
    routing_key      = "notification.queue"
    payload          = $payload
    payload_encoding = "string"
} | ConvertTo-Json

$encodedCreds = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("guest:guest"))

# Send message straight into the RabbitMQ queue, bypassing all other services!
$response = Invoke-RestMethod -Uri "http://localhost:15672/api/exchanges/%2f/amq.default/publish" `
    -Method Post `
    -Body $body `
    -Headers @{ "Authorization" = "Basic $encodedCreds" } `
    -ContentType "application/json"

if ($response.routed) {
    Write-Host "✅ Notification pushed directly to RabbitMQ!" -ForegroundColor Green
    Write-Host "Check the console of the notification-service container, and check your inbox for $yourEmail!" -ForegroundColor Yellow
}
else {
    Write-Host "❌ Failed to route message. Is RabbitMQ running?" -ForegroundColor Red
}
