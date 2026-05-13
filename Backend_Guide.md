# 🛠️ OmniCharge Backend: Deep-Dive Technical Guide

This guide explains the exact Java concepts, design patterns, and microservice architectures used in the OmniCharge backend, complete with real code snippets from the project.

---

## 1. OOPS (Object-Oriented Programming) Concepts

We heavily use OOPS to make the code modular, reusable, and secure.

### A. Encapsulation (Data Hiding)
We hide the internal state of our objects and only expose them through DTOs.
- **Snippet**: `User.java` (Entity) vs `AuthDtos.java` (DTO)

```java
// Entity: Represents the Database Table
public class User {
    private Long id;
    private String email;
    private String password; // Hidden from the outside world
    private String role;
}

// DTO: Represents the Data we send to the User
public class UserProfileResponse {
    private Long id;
    private String email;
    private String fullName;
    // Password is NOT here! That's Encapsulation.
}
```

### B. Abstraction (Layered Architecture)
The UI never talks to the Database directly. It talks to the **Service Layer**, which abstracts away the complexity.
- **Where**: `UserService.java`

```java
@Service
public class UserService {
    private final UserRepository userRepository; // Abstracted Data Access

    public UserProfileResponse getProfile(String email) {
        // The Controller doesn't know HOW we find the user, just that we do.
        User u = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToDto(u);
    }
}
```

---

## 2. Java 8+ Streams API

We use Streams to process collections of data (like lists of users or plans) elegantly and efficiently.
- **Where**: `UserService.java` -> `getAllUsers()`

```java
java.util.List<UserProfileResponse> content = userPage.getContent().stream()
    .map(u -> new UserProfileResponse(
        u.getId(), 
        u.getFullName(), 
        u.getEmail(),
        u.getMobileNumber(), 
        u.getRole().name(), 
        u.isEnabled(),
        u.getCreatedAt().toString()
    ))
    .collect(Collectors.toList());
```
**Explanation**: 
1. `.stream()`: Converts the list into a pipeline.
2. `.map()`: Transforms each `User` object into a `UserProfileResponse` object.
3. `.collect()`: Gathers the results back into a new List.

---

## 3. Global Exception Handling

Instead of using `try-catch` everywhere, we use a **Centralized Exception Handler**.
- **Where**: `GlobalExceptionHandler.java`

```java
@RestControllerAdvice // This catches exceptions from ALL Controllers
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class) // Specifically catches RuntimeErrors
    public ResponseEntity<ApiResponse<Object>> handleRuntime(RuntimeException ex) {
        return ResponseEntity.badRequest().body(ApiResponse.error(ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class) // Catches @Valid failures
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(MethodArgumentNotValidException ex) {
        // Logic to extract field-level errors
    }
}
```

---

## 4. AOP (Aspect Oriented Programming)

We use AOP to handle "Cross-Cutting Concerns" like logging and performance auditing.
- **Where**: `AuditAspect.java`

```java
@Aspect
@Component
public class AuditAspect {
    @Around("execution(* com.lpu.user_service.service..*(..))") // Apply to all service methods
    public Object logAudit(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.currentTimeMillis();
        Object result = joinPoint.proceed(); // Execute the actual method
        long duration = System.currentTimeMillis() - start;
        log.info("Method {} took {}ms", joinPoint.getSignature().getName(), duration);
        return result;
    }
}
```

---

## 5. Microservice Patterns

### A. API Gateway (The Entry Point)
- **Code**: `api-gateway/src/main/resources/application.yml`
```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: user-service
          uri: lb://USER-SERVICE # Routes to User Service using Load Balancing
          predicates:
            - Path=/api/auth/**
```

### B. Feign Client (Service-to-Service Sync)
- **Where**: `RechargeService` calling `OperatorService`.
```java
@FeignClient(name = "OPERATOR-SERVICE")
public interface OperatorClient {
    @GetMapping("/api/operators/plans/{id}")
    PlanDto getPlan(@PathVariable Long id);
}
```

### C. RabbitMQ (Async Messaging)
- **Where**: `PaymentService` notifies `NotificationService`.
```java
// Payment Service: Push to queue
rabbitTemplate.convertAndSend("notification.exchange", "notification.key", message);

// Notification Service: Listen to queue
@RabbitListener(queues = "notification.queue")
public void handleNotification(NotificationRequest req) {
    // Send SMS logic here
}
```

---

## 🛠️ How to Change/Replace Codes?

1.  **To Add a New Service**: Create a new Spring Boot project -> Add `Eureka Client` dependency -> Register in `api-gateway`.
2.  **To Change Logic**: Always modify the `Service` class. Never put logic in `Controller` or `Repository`.
3.  **To Add Validation**: Use `@NotBlank`, `@Size`, or `@Email` on your DTO fields. The `GlobalExceptionHandler` will automatically pick up errors.
