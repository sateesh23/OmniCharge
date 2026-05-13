# OmniCharge: Code Snippets & Block Explanations

This guide provides the **exact code blocks** from your project and explains what every single line does.

## 1. Global Exception Handling (recharge-service/../GlobalExceptionHandler.java)

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse> handleResourceNotFound(ResourceNotFoundException ex) {
        ApiResponse response = new ApiResponse(ex.getMessage(), false);
        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }
}
```
**Explanation:**
- `@RestControllerAdvice`: A Spring AOP annotation. It tells Spring to intercept exceptions thrown by ANY controller in this microservice.
- `@ExceptionHandler(ResourceNotFoundException.class)`: Tells Spring that if a `ResourceNotFoundException` is thrown anywhere, this specific method should handle it.
- `new ResponseEntity<>(response, HttpStatus.NOT_FOUND)`: Instead of sending an ugly HTML error page, this returns a neat JSON object (`{ "message": "Plan not found", "success": false }`) with a 404 HTTP status code.

## 2. JWT Generation (user-service/../JwtUtil.java)

```java
@Component
public class JwtUtil {
    private String SECRET_KEY = "my_super_secret_key...";

    public String generateToken(String email) {
        return Jwts.builder()
                .setSubject(email)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 10)) // 10 hours
                .signWith(SignatureAlgorithm.HS256, SECRET_KEY)
                .compact();
    }
}
```
**Explanation:**
- `Jwts.builder()`: We use the `io.jsonwebtoken` library to build the token.
- `setSubject(email)`: The "subject" is the main data payload of the token (the user's email).
- `setExpiration(...)`: The token will automatically become invalid after 10 hours.
- `signWith(...)`: This is the most important part. It mathematically signs the token using `HS256` and your `SECRET_KEY`. If a hacker tries to modify the email inside the token, the signature becomes invalid, and your server will reject it.

## 3. JWT Authentication Filter (user-service/../JwtAuthFilter.java)

```java
@Override
protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) {
    String authHeader = request.getHeader("Authorization");
    
    if (authHeader != null && authHeader.startsWith("Bearer ")) {
        String token = authHeader.substring(7);
        String username = jwtUtil.extractUsername(token);

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            if (jwtUtil.validateToken(token)) {
                // Set the user as authenticated in Spring Security
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(...);
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
    }
    filterChain.doFilter(request, response);
}
```
**Explanation:**
- `request.getHeader("Authorization")`: Reads the header sent by the React frontend.
- `authHeader.substring(7)`: Removes the "Bearer " text to get the raw token string.
- `jwtUtil.validateToken(token)`: Checks if the token is expired or manipulated.
- `SecurityContextHolder.getContext().setAuthentication(authToken)`: Tells Spring Security "I have verified this token, treat this request as an authenticated logged-in user."
- `filterChain.doFilter()`: Passes the request to the next filter or the Controller.

## 4. Redis Caching (operator-service/../PlanService.java)

```java
@Cacheable(value = "plans", key = "#operatorId")
public List<Plan> getPlansByOperatorId(Long operatorId) {
    return planRepository.findByOperatorId(operatorId);
}
```
**Explanation:**
- `@Cacheable`: This annotation entirely bypasses the method body if data is found in Redis.
- `value = "plans"`: The namespace in the Redis database.
- `key = "#operatorId"`: The exact key. If `operatorId` is 1, it checks Redis for `plans::1`.
- If Redis has `plans::1`, it returns the JSON string instantly. If not, it executes `planRepository.findByOperatorId(1)`, saves the result to PostgreSQL, saves it to Redis, and then returns it.

## 5. Synchronous Microservice Call (recharge-service/../OperatorClient.java)

```java
@FeignClient(name = "OPERATOR-SERVICE")
public interface OperatorClient {

    @GetMapping("/api/operators/plans/{id}")
    PlanDto getPlanDetails(@PathVariable("id") Long id);
}
```
**Explanation:**
- `@FeignClient(name = "OPERATOR-SERVICE")`: We do NOT hardcode IP addresses. Spring Cloud looks up "OPERATOR-SERVICE" in the Eureka registry, finds its IP (e.g., `192.168.1.5:8083`), and connects to it.
- `@GetMapping(...)`: Spring automatically generates the code to make an HTTP GET request to this URL, parses the JSON response, and converts it into a `PlanDto` Java object.

## 6. Asynchronous Messaging / RabbitMQ Publisher (recharge-service/../RechargeService.java)

```java
public void initiateRecharge(RechargeRequest request) {
    // 1. Validate plan synchronously using Feign
    PlanDto plan = operatorClient.getPlanDetails(request.getPlanId());
    
    // 2. Save transaction to database as PENDING
    Recharge recharge = new Recharge();
    recharge.setStatus(RechargeStatus.PENDING);
    rechargeRepository.save(recharge);

    // 3. Send message to RabbitMQ asynchronously
    PaymentRequestEvent event = new PaymentRequestEvent(recharge.getId(), plan.getPrice());
    rabbitTemplate.convertAndSend("recharge.exchange", "recharge.initiate", event);
}
```
**Explanation:**
- `operatorClient.getPlanDetails`: Halts the code to ask the operator-service if the plan is valid.
- `rechargeRepository.save()`: Logs the attempt so we don't lose track of it.
- `rabbitTemplate.convertAndSend(...)`: Converts the `PaymentRequestEvent` object to JSON and drops it into the `recharge.exchange` in RabbitMQ. It DOES NOT wait for the payment-service to respond. It finishes immediately, making the API extremely fast for the user.

## 7. Asynchronous Messaging / RabbitMQ Consumer (payment-service/../PaymentRabbitMQListener.java)

```java
@RabbitListener(queues = "recharge.initiate.queue")
public void processPayment(PaymentRequestEvent event) {
    try {
        // Simulate bank API delay
        Thread.sleep(3000);

        // Process successful payment
        Payment payment = new Payment(event.getRechargeId(), "SUCCESS");
        paymentRepository.save(payment);

        // Notify recharge-service that payment succeeded
        rabbitTemplate.convertAndSend("payment.exchange", "payment.success", new PaymentSuccessEvent(event.getRechargeId()));
    } catch (Exception e) {
        // Handle failure
    }
}
```
**Explanation:**
- `@RabbitListener`: A background worker that constantly watches the `recharge.initiate.queue`. As soon as the `recharge-service` drops a message there, this method triggers.
- `Thread.sleep(3000)`: Simulates connecting to a slow bank (like HDFC or ICICI). Because this is asynchronous, the user's browser is not frozen waiting for this!
- `paymentRepository.save()`: Saves the receipt to the payment DB.
- `rabbitTemplate.convertAndSend(...)`: Drops another message into a different queue so the `recharge-service` knows it can mark the transaction as successful and the `notification-service` knows it can send an email.

## 8. API Gateway Routing (api-gateway/src/main/resources/application.yml)

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: user-service-route
          uri: lb://USER-SERVICE
          predicates:
            - Path=/api/auth/**, /api/users/**
```
**Explanation:**
- `id: user-service-route`: A unique name for this rule.
- `uri: lb://USER-SERVICE`: `lb://` stands for Load Balancer. It asks Netflix Eureka "What is the IP address of USER-SERVICE?". If there are 3 copies of user-service running, it automatically balances the load between them.
- `predicates: Path=/api/auth/**`: If the React frontend makes a request to `http://localhost:8080/api/auth/login`, the gateway intercepts it, matches it to this rule, and forwards it to the user-service.

## 9. Eureka Discovery Server (discovery-server/../DiscoveryServerApplication.java)

```java
@SpringBootApplication
@EnableEurekaServer
public class DiscoveryServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(DiscoveryServerApplication.class, args);
    }
}
```
**Explanation:**
- `@EnableEurekaServer`: This single magic annotation transforms a completely empty Spring Boot application into a Netflix Eureka Service Registry. It spins up a server on port `8761` that acts as the "Phonebook" for the entire microservice ecosystem.

## 10. Audit Logging / Aspect Oriented Programming (recharge-service/../AuditAspect.java)

```java
@Aspect
@Component
public class AuditAspect {

    @Around("execution(* com.lpu.recharge_service.controller.*.*(..))")
    public Object logExecutionTime(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.currentTimeMillis();
        
        Object proceed = joinPoint.proceed(); // Executes the actual controller method
        
        long executionTime = System.currentTimeMillis() - start;
        System.out.println(joinPoint.getSignature() + " executed in " + executionTime + "ms");
        
        return proceed;
    }
}
```
**Explanation:**
- `@Aspect` & `@Component`: Registers this class as a Spring Aspect.
- `@Around("execution(...)")`: This is a "Pointcut". It tells Spring to intercept EVERY method execution inside the `controller` package. 
- `joinPoint.proceed()`: This is where the actual controller method (e.g., `initiateRecharge`) runs. We start a timer before it runs, and stop the timer after it finishes. We then log the execution time. This allows us to track performance without writing `System.currentTimeMillis()` inside every single controller file!
