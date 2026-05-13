# OmniCharge - Mobile Recharge and Utility Payment Platform

OmniCharge is a production-grade microservices backend and frontend system for mobile recharge and utility payment workflows. It is built with Spring Boot, Spring Cloud, PostgreSQL, RabbitMQ, Redis, Docker, and a React/Vite frontend.

The project simulates how real recharge platforms such as Paytm, PhonePe, or telecom self-care apps work behind the scenes: users authenticate, browse operators and plans, initiate recharges, complete OTP-based payments, and receive asynchronous notifications.

---

## Table of Contents

1. [What is OmniCharge?](#what-is-omnicharge)
2. [Business Problem and Project Goals](#business-problem-and-project-goals)
3. [Beginner Guide: Tech Stack and Microservices](#beginner-guide-tech-stack-and-microservices)
4. [Technology Stack](#technology-stack)
5. [Architecture Overview](#architecture-overview)
6. [Architecture Diagram Library](#architecture-diagram-library)
7. [Architecture Decisions and Design Patterns](#architecture-decisions-and-design-patterns)
8. [Service-by-Service Breakdown](#service-by-service-breakdown)
9. [Service Communication Flow](#service-communication-flow)
10. [Two-Step Payment Flow](#two-step-payment-flow)
11. [Database Design and ER Diagrams](#database-design-and-er-diagrams)
12. [Prerequisites](#prerequisites)
13. [Docker Desktop Recovery on Windows](#docker-desktop-recovery-on-windows)
14. [How to Start the Project](#how-to-start-the-project)
15. [Service Ports and URLs](#service-ports-and-urls)
16. [API Endpoints](#api-endpoints)
17. [Complete Test Flows](#complete-test-flows)
18. [How to Check Database Data](#how-to-check-database-data)

21. [Key Concepts Explained](#key-concepts-explained)
22. [Unit Testing](#unit-testing)
23. [Advanced Fault Tolerance and Testing](#advanced-fault-tolerance-and-testing)
24. [Troubleshooting](#troubleshooting)
25. [Project Structure](#project-structure)
26. [Industry-Standard Deep Dive Documentation](#industry-standard-deep-dive-documentation)
27. [Evaluation and Interview Notes](#evaluation-and-interview-notes)

---

## What is OmniCharge?

OmniCharge is a complete, full-stack application that demonstrates how a mobile recharge platform works internally. It includes both a comprehensive microservices backend and a modern React/Vite frontend interface.

When a user recharges a phone, the platform typically:

1. Authenticates the user with a JWT token.
2. Shows available telecom operators and recharge plans.
3. Creates a recharge request.
4. Processes the payment securely with OTP verification.
5. Sends confirmation notifications without blocking the payment.

This project implements that flow using independent microservices that communicate through HTTP, service discovery, Redis caching, and RabbitMQ messages.

---

## Business Problem and Project Goals

Real recharge and payment platforms must solve several backend problems at the same time:

- **Authentication at scale**: Every request must identify the user securely.
- **Fast catalogue access**: Operator and plan data must load quickly.
- **Reliable transaction flow**: Recharge and payment states must be tracked clearly.
- **Secure payment confirmation**: OTP verification prevents accidental or unauthorized completion.
- **Non-blocking notifications**: SMS/email/push notifications should not slow down payment completion.
- **Service isolation**: A failure in one module should not bring down the entire platform.
- **Traceability**: Developers should be able to follow a request across services.
- **Maintainability**: Each service should have its own controller, service, repository, DTO, entity, security, and exception layers.
- **Frontend State Management**: Redux is used to reliably track complex user state across a modern SPA.
- **Dynamic User Interface**: Using React to provide responsive, real-time feedback during payment and OTP flows.

OmniCharge is designed as an academic and production-style demonstration of these problems and their solutions across both the backend and frontend.

| Problem | OmniCharge Solution | Why It Matters |
|---|---|---|
| One large app is hard to maintain | Microservices | Services can be built, tested, and scaled independently |
| Hardcoded service URLs break easily | Eureka service discovery | Services find each other dynamically |
| Slow repeated database reads | Redis caching | Frequently used data returns faster |
| Payment should not wait for SMS | RabbitMQ async messaging | Notification work happens in the background |
| Users need secure sessions | JWT authentication | Password is not sent with every request |
| One service failure can spread | Resilience4J circuit breaker | Prevents cascading failure |
| Bugs are hard to locate across services | Zipkin tracing | Shows the request journey |
| Different services need different storage | Database per service | Preserves ownership and avoids tight coupling |

---

## Beginner Guide: Tech Stack and Microservices

If you are new to microservices, the names can sound heavy at first. Here is what each tool does in simple terms.

### The Tech Stack

- **Spring Boot**: The Java framework used to build each web service quickly.
- **Microservices Architecture**: The system is split into smaller applications instead of one giant monolith. If one service fails, the others can continue running.
- **PostgreSQL**: The relational database. Each business service has its own database.
- **Spring Cloud Gateway**: The front door of the backend. Clients call the gateway on port `8080`, and the gateway routes requests to the right service.
- **Eureka Discovery Server**: The service phonebook. Services register themselves and discover each other dynamically.
- **Spring Cloud Config Server**: The central configuration source for the services.
- **RabbitMQ**: The message broker used for asynchronous notifications. Services publish events, and the notification service consumes them.
- **Redis**: The in-memory cache used to speed up repeated reads.
- **JWT**: The login token used to prove a user is authenticated without sending the password again.
- **Docker and Docker Compose**: The container system used to run the databases, message broker, cache, frontend, and all services with one command.
- **Zipkin**: The tracing UI used to follow requests across services.

- **React/Vite**: The frontend application served through Docker on port `5173`.

### The Service Ecosystem

1. **API Gateway (`api-gateway`)**: Routes external traffic to the correct internal service.
2. **Config Server (`config-server`)**: Provides centralized configuration to the Spring services.
3. **Discovery Server (`discovery-server`)**: Runs Eureka service discovery.
4. **User Service (`user-service`)**: Handles registration, login, JWT generation, profiles, OTP login helpers, and admin user management.
5. **Operator Service (`operator-service`)**: Manages telecom operators and recharge plans.
6. **Recharge Service (`recharge-service`)**: Creates and manages recharge requests.
7. **Payment Service (`payment-service`)**: Handles payment initiation, OTP generation, OTP verification, transactions, and revenue data.
8. **Notification Service (`notification-service`)**: Consumes notification events and stores/simulates SMS notifications.
9. **Frontend (`frontend`)**: React/Vite user interface that talks to the backend through the API Gateway.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Java 17 | Main programming language |
| Spring Boot | Microservice application framework |
| Spring Cloud Gateway | API gateway and request routing |
| Spring Cloud Eureka | Service discovery |
| Spring Cloud Config | Centralized configuration |
| Spring Cloud OpenFeign | Service-to-service HTTP clients |
| Spring Security + JWT | Authentication and authorization |
| PostgreSQL | Persistent relational storage |
| RabbitMQ | Asynchronous event/message broker |
| Redis | Cache for fast repeated reads |
| Resilience4J | Circuit breaker and fault tolerance |
| Micrometer + Zipkin | Distributed tracing |
| Swagger/OpenAPI | API documentation and testing |
| JUnit 5 + Mockito | Unit testing |
| Docker Compose | Local orchestration |
| React + Vite | Frontend |

---

## Architecture Overview

```text
                         [Client / Frontend / Swagger UI / Postman]
                                           |
                                           v
                            +----------------------------+
                            |     API GATEWAY (8080)     |
                            | Routes requests by URL path|
                            +----------------------------+
                              |       |       |       |
             +----------------+       |       |       +----------------+
             |                        |       |                        |
      +------v------+         +-------v---+   |                +-------v-------+
      | User Service|         | Operator  |   |                | Notification  |
      |   (8081)    |         | Service   |   |                | Service       |
      +------+------+         |  (8082)   |   |                |   (8084)      |
             |                +-----+-----+   |                +-------+-------+
             v                      |         |                        ^
          [userdb]                  v         |                        |
                              [operatordb]    |                   [RabbitMQ]
                                   |          |                        ^
                                 [Redis]      |                        |
                                              |                        |
                                      +-------v--------+       +-------+------+
                                      | Recharge       |       | Payment      |
                                      | Service (8083) |       | Service(8085)|
                                      +-------+--------+       +-------+------+
                                              |                        |
                                              v                        v
                                         [rechargedb]              [paymentdb]

      Infrastructure: Eureka 8761, Config Server 8888, Zipkin 9411,
      RabbitMQ UI 15672, PostgreSQL 5432, Redis 6379, Frontend 5173
```

### Request Flow

1. The client sends requests to `http://localhost:8080/api/...`.
2. The API Gateway routes the request to the correct service.
3. Protected endpoints validate the JWT token.
4. The target service processes the request and returns a response.
5. For notifications, services publish RabbitMQ events.
6. The notification service consumes those events and saves/displays notification data.

---

## Architecture Diagram Library

This section explains OmniCharge through diagrams. The goal is not only to show boxes, but to make the project easy to explain in an interview. Each diagram is followed by a plain-English explanation of what the diagram means and why the design matters.

### Overall Layered Architecture

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        FE["React/Vite Frontend\nPort 5173"]
        Swagger["Swagger UI"]
        Postman["Postman / REST Client"]
    end

    subgraph Edge["Edge Layer"]
        Gateway["API Gateway\nSpring Cloud Gateway\nPort 8080"]
    end

    subgraph Platform["Platform Services"]
        Config["Config Server\nPort 8888"]
        Eureka["Discovery Server / Eureka\nPort 8761"]
        Zipkin["Zipkin Tracing\nPort 9411"]
    end

    subgraph Business["Business Microservices"]
        User["User Service\nPort 8081"]
        Operator["Operator Service\nPort 8082"]
        Recharge["Recharge Service\nPort 8083"]
        Notification["Notification Service\nPort 8084"]
        Payment["Payment Service\nPort 8085"]
    end

    subgraph Infra["Infrastructure"]
        Postgres["PostgreSQL\nPort 5432\n5 Databases"]
        Redis["Redis\nPort 6379"]
        Rabbit["RabbitMQ\n5672 / 15672"]
    end

    FE --> Gateway
    Swagger --> Gateway
    Postman --> Gateway

    Gateway --> User
    Gateway --> Operator
    Gateway --> Recharge
    Gateway --> Payment
    Gateway --> Notification

    User --> Postgres
    Operator --> Postgres
    Recharge --> Postgres
    Payment --> Postgres
    Notification --> Postgres

    Operator --> Redis
    Recharge --> Redis

    Recharge --> Rabbit
    Payment --> Rabbit
    Rabbit --> Notification

    User -. registers .-> Eureka
    Operator -. registers .-> Eureka
    Recharge -. registers .-> Eureka
    Payment -. registers .-> Eureka
    Notification -. registers .-> Eureka
    Gateway -. discovers services .-> Eureka

    User -. config .-> Config
    Operator -. config .-> Config
    Recharge -. config .-> Config
    Payment -. config .-> Config
    Notification -. config .-> Config

    Gateway -. traces .-> Zipkin
    User -. traces .-> Zipkin
    Operator -. traces .-> Zipkin
    Recharge -. traces .-> Zipkin
    Payment -. traces .-> Zipkin
    Notification -. traces .-> Zipkin

    classDef client fill:#ede9fe,stroke:#7c3aed,color:#2e1065,stroke-width:2px
    classDef edge fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:3px
    classDef platform fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef infra fill:#f97316,stroke:#9a3412,color:#ffffff,stroke-width:2px
    classDef data fill:#336791,stroke:#1e3a5f,color:#ffffff,stroke-width:2px
    classDef cache fill:#dc2626,stroke:#7f1d1d,color:#ffffff,stroke-width:2px
    classDef queue fill:#ff6600,stroke:#9a3412,color:#ffffff,stroke-width:2px

    class FE,Swagger,Postman client
    class Gateway edge
    class Config,Eureka,Zipkin platform
    class User,Operator,Recharge,Payment,Notification service
    class Postgres data
    class Redis cache
    class Rabbit queue
```

The architecture is divided into five layers. The client layer contains the browser frontend and API testing tools. The edge layer contains the API Gateway, which is the only backend URL the frontend should need to know. The platform-services layer contains services that support the whole system: configuration, discovery, and tracing. The business layer contains the domain microservices. The infrastructure layer contains databases, cache, and message broker.

This diagram is important because it shows that OmniCharge is not just several Java applications placed beside each other. It is a coordinated distributed system. The gateway controls entry, Eureka provides discovery, Config Server provides settings, the services own business logic, and the infrastructure layer supports persistence, caching, messaging, and tracing.

### Docker Compose Startup Diagram

```mermaid
flowchart TD
    Start["docker-compose up --build"] --> Infra["Start infrastructure containers"]
    Infra --> Pg["PostgreSQL healthy"]
    Infra --> Rmq["RabbitMQ healthy"]
    Infra --> Rd["Redis healthy"]
    Infra --> Zp["Zipkin running"]

    Pg --> Config["Config Server starts"]
    Config --> ConfigHealth["Config Server health check passes"]
    ConfigHealth --> Eureka["Discovery Server starts"]
    Eureka --> EurekaHealth["Eureka health check passes"]

    EurekaHealth --> Gateway["API Gateway starts"]
    EurekaHealth --> User["User Service starts"]
    EurekaHealth --> Operator["Operator Service starts"]
    EurekaHealth --> Recharge["Recharge Service starts"]
    EurekaHealth --> Payment["Payment Service starts"]
    EurekaHealth --> Notification["Notification Service starts"]

    Gateway --> Frontend["Frontend container starts"]
    User --> Registered["Services appear in Eureka dashboard"]
    Operator --> Registered
    Recharge --> Registered
    Payment --> Registered
    Notification --> Registered

    classDef start fill:#ede9fe,stroke:#7c3aed,color:#2e1065,stroke-width:2px
    classDef infra fill:#f97316,stroke:#9a3412,color:#ffffff,stroke-width:2px
    classDef platform fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef ready fill:#16a34a,stroke:#166534,color:#ffffff,stroke-width:2px

    class Start start
    class Infra,Pg,Rmq,Rd,Zp infra
    class Config,ConfigHealth,Eureka,EurekaHealth platform
    class Gateway,User,Operator,Recharge,Payment,Notification,Frontend service
    class Registered ready
```

Docker Compose does not simply start one application. It starts a full environment. PostgreSQL, Redis, RabbitMQ, and Zipkin are the base infrastructure. Config Server and Eureka then start because the business services depend on them. After Eureka is healthy, the gateway and business services can start and register themselves. Finally, the frontend starts and can call the gateway.

This order explains why the first startup can take time. If a business service starts before PostgreSQL or Eureka is ready, it may fail at first and then restart. That is normal in distributed local environments, and the `restart: on-failure` policy helps services recover.

### Request Routing Diagram

```mermaid
flowchart LR
    Client["Frontend / Swagger / Postman"] --> Gateway["API Gateway :8080"]

    Gateway --> AuthRoute["/api/auth/**"]
    Gateway --> OperatorRoute["/api/operators/**"]
    Gateway --> RechargeRoute["/api/recharges/**"]
    Gateway --> PaymentRoute["/api/payments/**"]
    Gateway --> NotificationRoute["/api/notifications/**"]

    AuthRoute --> User["user-service :8081"]
    OperatorRoute --> Operator["operator-service :8082"]
    RechargeRoute --> Recharge["recharge-service :8083"]
    PaymentRoute --> Payment["payment-service :8085"]
    NotificationRoute --> Notification["notification-service :8084"]

    classDef client fill:#ede9fe,stroke:#7c3aed,color:#2e1065,stroke-width:2px
    classDef gateway fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:3px
    classDef route fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px

    class Client client
    class Gateway gateway
    class AuthRoute,OperatorRoute,RechargeRoute,PaymentRoute,NotificationRoute route
    class User,Operator,Recharge,Payment,Notification service
```

The gateway routes by URL path. A login request and a payment request both enter through `localhost:8080`, but they go to different services internally. This gives the frontend a stable backend address and keeps internal service ports hidden.

In an interview, the key point is that the gateway separates public API design from internal service topology. If `payment-service` later runs multiple instances or changes host internally, the client should not care.

### User Service Internal Diagram

```mermaid
flowchart TB
    AuthController["AuthController\n/api/auth"] --> UserService["UserService\nregistration, login, profile, admin"]
    AuthController --> OtpService["OtpService\nmobile OTP login"]

    UserService --> UserRepo["UserRepository"]
    OtpService --> OtpRepo["OtpRecordRepository"]
    OtpService --> SmsAbstraction["SmsService interface"]
    SmsAbstraction --> ConsoleSms["ConsoleSmsService"]
    SmsAbstraction --> TwilioSms["TwilioSmsService"]
    UserService --> EmailOtp["EmailOtpService"]

    UserService --> JwtUtil["generate/parse JWT"]
    AuthFilter["JwtAuthFilter"] --> JwtUtil
    Security["SecurityConfig"] --> AuthFilter

    UserRepo --> UserDb["userdb.users"]
    OtpRepo --> UserDb2["userdb.otp_records"]

    classDef controller fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef security fill:#7c3aed,stroke:#4c1d95,color:#ffffff,stroke-width:2px
    classDef repository fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef database fill:#336791,stroke:#1e3a5f,color:#ffffff,stroke-width:2px

    class AuthController controller
    class UserService,OtpService,EmailOtp,SmsAbstraction,ConsoleSms,TwilioSms service
    class JwtUtil,AuthFilter,Security security
    class UserRepo,OtpRepo repository
    class UserDb,UserDb2 database
```

The user service is the identity boundary of OmniCharge. `AuthController` receives HTTP requests and delegates to service classes. `UserService` owns registration, login, profile, password, and admin operations. `OtpService` handles mobile OTP login. `JwtUtil` creates and reads JWT tokens, while `JwtAuthFilter` validates tokens for protected endpoints.

This service is intentionally separate because credentials and roles are sensitive. Other services should not store passwords or own login logic. They should only validate JWTs and apply authorization rules.

### Operator Service Internal Diagram

```mermaid
flowchart TB
    OperatorController["OperatorController\n/api/operators"] --> OperatorService["OperatorService\ncatalogue business logic"]
    OperatorService --> OperatorRepo["OperatorRepository"]
    OperatorService --> PlanRepo["RechargePlanRepository"]
    OperatorService --> Cache["Redis Cache\noperator/plan reads"]
    DataSeeder["DataSeeder\noptional seed catalogue"] --> OperatorRepo
    DataSeeder --> PlanRepo

    Security["SecurityConfig + JwtAuthFilter"] --> OperatorController
    OperatorRepo --> OperatorDb["operatordb.operators"]
    PlanRepo --> PlanDb["operatordb.recharge_plans"]

    classDef controller fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef security fill:#7c3aed,stroke:#4c1d95,color:#ffffff,stroke-width:2px
    classDef repository fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef cache fill:#dc2626,stroke:#7f1d1d,color:#ffffff,stroke-width:2px
    classDef database fill:#336791,stroke:#1e3a5f,color:#ffffff,stroke-width:2px

    class OperatorController controller
    class OperatorService,DataSeeder service
    class Security security
    class OperatorRepo,PlanRepo repository
    class Cache cache
    class OperatorDb,PlanDb database
```

The operator service owns the catalogue: telecom operators and their plans. Public users can read active operators and plans. Admins can create, update, activate, deactivate, or delete catalogue records.

The important design detail is that recharge service does not own plan data. It asks operator service for plan details. This keeps plan management in one service and prevents duplicated catalogue logic.

### Recharge Service Internal Diagram

```mermaid
flowchart TB
    RechargeController["RechargeController\n/api/recharges"] --> RechargeService["RechargeService\nrecharge lifecycle"]
    RechargeService --> RechargeRepo["RechargeRepository"]
    RechargeService --> OperatorClient["OperatorClient\nFeign HTTP client"]
    RechargeService --> RabbitTemplate["RabbitTemplate\npublish notification event"]
    RechargeService --> Cache["Redis Cache\nrechargeHistory"]
    RechargeService --> CircuitBreaker["Resilience4J Circuit Breaker"]

    OperatorClient --> OperatorService["operator-service\n/api/operators/plans/{planId}"]
    RabbitTemplate --> RabbitMQ["RabbitMQ notification exchange"]
    RechargeRepo --> RechargeDb["rechargedb.recharges"]

    RabbitMQ --> NotificationService["notification-service consumes event"]

    classDef controller fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef client fill:#0ea5e9,stroke:#075985,color:#ffffff,stroke-width:2px
    classDef resilience fill:#7c3aed,stroke:#4c1d95,color:#ffffff,stroke-width:2px
    classDef repository fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef cache fill:#dc2626,stroke:#7f1d1d,color:#ffffff,stroke-width:2px
    classDef queue fill:#ff6600,stroke:#9a3412,color:#ffffff,stroke-width:2px
    classDef database fill:#336791,stroke:#1e3a5f,color:#ffffff,stroke-width:2px

    class RechargeController controller
    class RechargeService,NotificationService service
    class OperatorClient,OperatorService client
    class CircuitBreaker resilience
    class RechargeRepo repository
    class Cache cache
    class RabbitTemplate,RabbitMQ queue
    class RechargeDb database
```

The recharge service is the order/recharge lifecycle service. It validates the selected plan by calling operator service. After plan validation, it stores a pending recharge in `rechargedb`. It also publishes a notification event, but notification failure should not stop the recharge from being created.

This service shows both synchronous and asynchronous communication. The operator call is synchronous because recharge cannot proceed without plan details. The notification event is asynchronous because it is a side effect that can happen after the main record is saved.

### Payment Service Internal Diagram

```mermaid
flowchart TB
    PaymentController["PaymentController\n/api/payments"] --> PaymentService["PaymentService\nOTP payment workflow"]
    PaymentService --> PaymentRepo["PaymentRepository"]
    PaymentService --> SecureRandom["SecureRandom\n6-digit OTP"]
    PaymentService --> RabbitTemplate["RabbitTemplate\nOTP/success events"]
    PaymentRepo --> PaymentDb["paymentdb.payments"]
    RabbitTemplate --> RabbitMQ["RabbitMQ notification exchange"]
    RabbitMQ --> NotificationService["notification-service"]

    PaymentService --> Initiate["initiatePayment()\ncreate PENDING payment"]
    PaymentService --> Verify["verifyOtpAndCompletePayment()\nvalidate OTP and mark SUCCESS"]

    classDef controller fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef security fill:#7c3aed,stroke:#4c1d95,color:#ffffff,stroke-width:2px
    classDef repository fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef queue fill:#ff6600,stroke:#9a3412,color:#ffffff,stroke-width:2px
    classDef database fill:#336791,stroke:#1e3a5f,color:#ffffff,stroke-width:2px
    classDef step fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px

    class PaymentController controller
    class PaymentService,NotificationService service
    class SecureRandom security
    class PaymentRepo repository
    class RabbitTemplate,RabbitMQ queue
    class PaymentDb database
    class Initiate,Verify step
```

The payment service is the transaction service. It creates a payment record, generates a transaction ID, generates a secure OTP, stores OTP expiry, and returns a response telling the user where the OTP was sent. The transaction is not complete yet. Completion happens only after `/api/payments/verify-otp` succeeds.

The payment service is one of the most important interview points in this project because it demonstrates transaction state, security, OTP expiry, duplicate-payment prevention, event publishing, and revenue reporting.

### Notification Service Internal Diagram

```mermaid
flowchart TB
    NotificationController["NotificationController\n/api/notifications"] --> NotificationService["NotificationService\nmanual send and queries"]
    NotificationListener["NotificationListener\nRabbitMQ consumer"] --> NotificationService
    NotificationService --> NotificationRepo["NotificationRepository"]
    NotificationService --> EmailService["EmailService\nemail delivery support"]
    NotificationRepo --> NotificationDb["notificationdb.notifications"]
    RabbitMQ["RabbitMQ notification queue"] --> NotificationListener

    classDef controller fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef listener fill:#7c3aed,stroke:#4c1d95,color:#ffffff,stroke-width:2px
    classDef repository fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef queue fill:#ff6600,stroke:#9a3412,color:#ffffff,stroke-width:2px
    classDef database fill:#336791,stroke:#1e3a5f,color:#ffffff,stroke-width:2px

    class NotificationController controller
    class NotificationService,EmailService service
    class NotificationListener listener
    class NotificationRepo repository
    class RabbitMQ queue
    class NotificationDb database
```

The notification service is both an API service and an event consumer. It can receive manual send requests through Swagger, but its more important role is consuming RabbitMQ messages from recharge and payment services. It stores notification records so users can later view notification history and unread counts.

This service is deliberately decoupled from payment and recharge. That means notification delivery can be improved later without rewriting the payment workflow.

### Frontend Architecture Diagram

```mermaid
flowchart TB
    Pages["React Pages\nLogin, Register, Browse Plans,\nRecharge, History, Admin"] --> Components["Reusable Components\nNavbar, Layouts, Modals, Routes"]
    Components --> Redux["Redux Store\nslices for auth, operators,\nrecharge, payment, notifications"]
    Pages --> Services["API Service Layer\nAxios wrappers"]
    Redux --> Services
    Services --> Gateway["API Gateway\nhttp://localhost:8080"]

    ProtectedRoute["ProtectedRoute"] --> Pages
    AdminRoute["AdminRoute"] --> Pages
    AuthSlice["authSlice stores token/role"] --> ProtectedRoute
    AuthSlice --> AdminRoute

    classDef page fill:#ede9fe,stroke:#7c3aed,color:#2e1065,stroke-width:2px
    classDef component fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:2px
    classDef state fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef service fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef gateway fill:#f97316,stroke:#9a3412,color:#ffffff,stroke-width:2px
    classDef guard fill:#7c3aed,stroke:#4c1d95,color:#ffffff,stroke-width:2px

    class Pages page
    class Components component
    class Redux,AuthSlice state
    class Services service
    class Gateway gateway
    class ProtectedRoute,AdminRoute guard
```

The frontend has a normal production-style structure. Pages render screens, components provide reusable UI, Redux stores shared state, and service files isolate HTTP calls. Protected routes check whether a user is logged in, and admin routes check whether the role is admin.

This frontend structure matters because it mirrors the backend separation. Instead of writing API calls directly inside every component, the frontend uses service modules such as `authService`, `operatorService`, `rechargeService`, `paymentService`, and `notificationService`.

### Database Ownership Diagram

```mermaid
erDiagram
    USER_SERVICE ||--|| USERDB : owns
    OPERATOR_SERVICE ||--|| OPERATORDB : owns
    RECHARGE_SERVICE ||--|| RECHARGEDB : owns
    PAYMENT_SERVICE ||--|| PAYMENTDB : owns
    NOTIFICATION_SERVICE ||--|| NOTIFICATIONDB : owns

    USERDB {
        table users
        table otp_records
    }
    OPERATORDB {
        table operators
        table recharge_plans
    }
    RECHARGEDB {
        table recharges
    }
    PAYMENTDB {
        table payments
    }
    NOTIFICATIONDB {
        table notifications
    }
```

This diagram is about ownership, not foreign-key joins. In a microservices architecture, the user service owns user data, payment service owns payment data, and so on. A service should not directly connect to another service's database just because it needs data. It should call an API or consume an event.

That is why recharge service calls operator service for plan details. It does not read `operatordb` directly.

### Authentication and Authorization Diagram

```mermaid
sequenceDiagram
    participant Client as Frontend/Postman
    participant Gateway as API Gateway
    participant UserSvc as User Service
    participant ProtectedSvc as Protected Service

    Client->>Gateway: POST /api/auth/login
    Gateway->>UserSvc: Route login request
    UserSvc->>UserSvc: Validate password and account status
    UserSvc-->>Gateway: AuthResponse with JWT
    Gateway-->>Client: JWT returned

    Client->>Gateway: Protected request with Authorization header
    Gateway->>ProtectedSvc: Route request
    ProtectedSvc->>ProtectedSvc: JwtAuthFilter validates token
    ProtectedSvc->>ProtectedSvc: Check role/authorization
    ProtectedSvc-->>Gateway: Business response
    Gateway-->>Client: Response
```

Color note: sequence diagrams are rendered by the Markdown viewer, so their exact participant colors can vary by tool. The flowchart diagrams in this README use explicit Mermaid `classDef` styles to keep colors stable wherever Mermaid supports custom styling.

Login and authorization are different steps. Login proves who the user is and returns a token. Later requests use that token. Protected services validate the token before executing business logic. Admin-only endpoints additionally require the admin role.

### Complete Recharge and Payment Sequence

```mermaid
sequenceDiagram
    participant U as User/Frontend
    participant G as API Gateway
    participant R as Recharge Service
    participant O as Operator Service
    participant P as Payment Service
    participant Q as RabbitMQ
    participant N as Notification Service

    U->>G: POST /api/recharges/initiate
    G->>R: Route recharge request
    R->>O: GET /api/operators/plans/{planId}
    O-->>R: Plan details
    R->>R: Save recharge as PENDING
    R->>Q: Publish recharge initiated event
    Q-->>N: Deliver event
    N->>N: Save/print notification
    R-->>G: RechargeResponse with rechargeId
    G-->>U: Recharge is pending

    U->>G: POST /api/payments/initiate
    G->>P: Route payment request
    P->>P: Create transaction ID and OTP
    P->>P: Save payment as PENDING
    P->>Q: Publish OTP event
    Q-->>N: Deliver OTP event
    N->>N: Save/print/send OTP
    P-->>G: OtpResponse with paymentId
    G-->>U: Prompt user for OTP

    U->>G: POST /api/payments/verify-otp
    G->>P: Route OTP verification
    P->>P: Check PENDING, expiry, OTP match
    P->>P: Mark payment SUCCESS and clear OTP
    P->>Q: Publish payment success event
    Q-->>N: Deliver success event
    N->>N: Save/print success notification
    P-->>G: PaymentResponse SUCCESS
    G-->>U: Payment complete
```

This sequence is the core of OmniCharge. It touches the gateway, recharge service, operator service, payment service, RabbitMQ, notification service, and multiple databases. If you can explain this diagram clearly, you can explain the whole project clearly.

### Admin Catalogue Management Sequence

```mermaid
sequenceDiagram
    participant Admin as Admin Frontend/Postman
    participant G as API Gateway
    participant O as Operator Service
    participant DB as operatordb

    Admin->>G: POST /api/operators/add with ADMIN JWT
    G->>O: Route request
    O->>O: JwtAuthFilter validates token
    O->>O: @PreAuthorize checks ROLE_ADMIN
    O->>DB: Save operator
    DB-->>O: Operator saved
    O-->>G: OperatorResponse
    G-->>Admin: Operator created

    Admin->>G: POST /api/operators/{id}/plans/add
    G->>O: Route request
    O->>O: Validate admin and plan request
    O->>DB: Save recharge plan
    DB-->>O: Plan saved
    O-->>G: PlanResponse
    G-->>Admin: Plan created
```

Admin catalogue management is separated from user recharge operations. Normal users can browse active operators and plans, but write operations require admin authorization.

### Notification Event Flow Diagram

```mermaid
flowchart LR
    Recharge["Recharge Service\nrecharge initiated"] --> Exchange["RabbitMQ\nnotification exchange"]
    PaymentOtp["Payment Service\nOTP generated"] --> Exchange
    PaymentSuccess["Payment Service\npayment success"] --> Exchange
    Exchange --> Queue["notification queue"]
    Queue --> Listener["NotificationListener"]
    Listener --> Service["NotificationService"]
    Service --> Db["notificationdb.notifications"]
    Service --> Logs["Console logs / email support"]

    classDef producer fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef queue fill:#ff6600,stroke:#9a3412,color:#ffffff,stroke-width:2px
    classDef consumer fill:#7c3aed,stroke:#4c1d95,color:#ffffff,stroke-width:2px
    classDef service fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    classDef database fill:#336791,stroke:#1e3a5f,color:#ffffff,stroke-width:2px
    classDef output fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px

    class Recharge,PaymentOtp,PaymentSuccess producer
    class Exchange,Queue queue
    class Listener consumer
    class Service service
    class Db database
    class Logs output
```

This diagram shows why RabbitMQ is used. Recharge and payment services do not need to know exactly how notifications are delivered. They only publish events. Notification service owns the delivery and persistence side.

### Circuit Breaker Flow Diagram

```mermaid
flowchart TD
    Request["User initiates recharge"] --> Recharge["Recharge Service"]
    Recharge --> CallOperator["Call Operator Service through Feign"]
    CallOperator --> Success{"Operator responds?"}
    Success -- yes --> Save["Validate plan and save PENDING recharge"]
    Success -- no --> FailCount["Circuit breaker records failure"]
    FailCount --> Threshold{"Failure threshold reached?"}
    Threshold -- no --> Error["Return current error"]
    Threshold -- yes --> Open["Circuit opens"]
    Open --> Fallback["Fallback returns controlled message"]
    Fallback --> User["User sees: try again later"]

    classDef request fill:#ede9fe,stroke:#7c3aed,color:#2e1065,stroke-width:2px
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef decision fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px
    classDef success fill:#16a34a,stroke:#166534,color:#ffffff,stroke-width:2px
    classDef failure fill:#dc2626,stroke:#7f1d1d,color:#ffffff,stroke-width:2px
    classDef fallback fill:#7c3aed,stroke:#4c1d95,color:#ffffff,stroke-width:2px

    class Request,User request
    class Recharge,CallOperator service
    class Success,Threshold decision
    class Save success
    class FailCount,Error,Open failure
    class Fallback fallback
```

The circuit breaker protects recharge service from repeatedly waiting on operator service when operator service is unhealthy. This is a realistic distributed-system reliability pattern.

### Cache Flow Diagram

```mermaid
flowchart TD
    Request["GET /api/recharges/user/{userId}"] --> CacheCheck{"Redis has cache key?"}
    CacheCheck -- yes --> Redis["Return cached history"]
    CacheCheck -- no --> Db["Query rechargedb"]
    Db --> Store["Store result in Redis"]
    Store --> Response["Return response"]

    Write["Create/update/delete recharge"] --> Evict["Evict rechargeHistory cache"]

    classDef request fill:#ede9fe,stroke:#7c3aed,color:#2e1065,stroke-width:2px
    classDef decision fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px
    classDef cache fill:#dc2626,stroke:#7f1d1d,color:#ffffff,stroke-width:2px
    classDef database fill:#336791,stroke:#1e3a5f,color:#ffffff,stroke-width:2px
    classDef success fill:#16a34a,stroke:#166534,color:#ffffff,stroke-width:2px
    classDef write fill:#f97316,stroke:#9a3412,color:#ffffff,stroke-width:2px

    class Request,Response request
    class CacheCheck decision
    class Redis,Store,Evict cache
    class Db database
    class Write write
```

Cache is not just about making reads faster. Correct cache invalidation is equally important. OmniCharge evicts history cache when recharge records change so the next read can load fresh data.

---

## Architecture Decisions and Design Patterns

### Why Microservices Instead of a Monolith?

A monolithic recharge app would keep user, operator, recharge, payment, and notification logic in one codebase and often one database. That is easier at the beginning, but it becomes hard to scale and maintain as the project grows.

OmniCharge uses microservices so each business capability has a clear owner:

- User identity stays inside `user-service`.
- Operator and plan data stays inside `operator-service`.
- Recharge lifecycle stays inside `recharge-service`.
- Payment state and OTP verification stay inside `payment-service`.
- Notifications stay inside `notification-service`.

This separation makes the system easier to explain, test, debug, and extend.

### Design Patterns Used

| Pattern | Where Used | Purpose |
|---|---|---|
| API Gateway Pattern | `api-gateway` | Single external entry point for all APIs |
| Service Registry Pattern | `discovery-server` | Dynamic service discovery through Eureka |
| Config Server Pattern | `config-server` | Centralized application configuration |
| Database per Service | PostgreSQL databases | Each service owns its data |
| Repository Pattern | `repository` packages | Isolates persistence logic |
| DTO Pattern | `dto` packages | Separates API payloads from database entities |
| Layered Architecture | controller/service/repository | Keeps web, business, and data logic separate |
| Circuit Breaker Pattern | Resilience4J | Prevents cascading service failure |
| Async Messaging Pattern | RabbitMQ | Decouples notifications from transactions |
| Cache-Aside Pattern | Redis caching | Reads from cache when possible, database when needed |
| Centralized Exception Handling | `GlobalExceptionHandler` | Converts exceptions into consistent API responses |

### Why Separate Database Per Service?

Each business service owns its own database because sharing a single database creates hidden coupling. If payment code directly reads user tables or recharge tables, changing one service can break another. Separate databases force services to communicate through APIs and events, which keeps boundaries clean.

### Why RabbitMQ for Notifications?

Notifications are important, but they should not decide whether a payment succeeds. If SMS delivery is slow, the user should not wait. RabbitMQ lets payment and recharge services publish events quickly while the notification service consumes and processes those events separately.

### Why Redis?

Some data is read much more often than it changes. Operator lists, plan lists, and recharge histories are good candidates for caching. Redis keeps that data in memory so repeated requests are faster than repeated database queries.

---

## Service-by-Service Breakdown

### 1. API Gateway

**Port**: `8080`

The gateway is the only entry point clients should use for API testing. It receives requests such as `/api/auth/login` or `/api/payments/initiate` and forwards them to the correct backend service.

In a real platform, exposing every microservice directly to the frontend is risky and inconvenient. The frontend would need to know five different backend ports, and any internal service change would affect the client. OmniCharge avoids that by placing the API Gateway in front of all services. The frontend, Swagger, and Postman clients all call `http://localhost:8080`, while the gateway handles internal routing.

When an interviewer asks what the gateway does, explain it as the traffic controller of the system. It receives the request, checks the route pattern, and forwards the request to the correct service. It also gives the architecture a production-style shape because clients are separated from internal service locations.

The gateway is also the place where cross-cutting edge concerns can live. In this project, it already includes route handling and rate-limiter configuration support. In a larger production system, the gateway can also handle request throttling, CORS policy, authentication pre-checks, request logging, and API version routing.

```text
Client request:
http://localhost:8080/api/payments/initiate

Gateway decision:
/api/payments/** belongs to payment-service

Internal route:
payment-service running on port 8085
```

So the API Gateway does not own payment logic, user logic, or recharge logic. Its job is to keep the outside world connected to the correct inside service.

### 2. Config Server

**Port**: `8888`

The config server centralizes Spring configuration so services do not duplicate environment-specific settings.

In a microservices project, every service needs configuration: application name, port, Eureka settings, database connection, tracing settings, cache settings, and security settings. If every service stores everything separately, configuration becomes hard to maintain. The Config Server solves this by acting as a central source of configuration.

During startup, services can fetch their settings from Config Server. This matters because the project has several services that must be consistent with each other. For example, services must know where Eureka is, how tracing is configured, and which profile is active.

For interview explanation, say that Config Server reduces configuration duplication and makes environment management cleaner. In local development, Docker Compose passes environment variables and starts the config server. In a production version, the config server could be backed by a secure Git repository or centralized configuration store.

```text
Business service starts
        |
        v
Asks Config Server for configuration
        |
        v
Loads properties for active profile
        |
        v
Registers with Eureka and starts serving requests
```

### 3. Discovery Server

**Port**: `8761`

The discovery server is the Eureka registry. Business services register themselves here after startup.

In static applications, one service can call another by hardcoded URL. That approach becomes weak in a containerized or cloud environment because services can restart, move, or scale into multiple instances. Eureka solves this by maintaining a live registry of service instances.

When `user-service`, `operator-service`, `recharge-service`, `payment-service`, and `notification-service` start, they register with Eureka. The gateway and Feign clients can then discover those services by name. This is why you should wait for services to appear in the Eureka dashboard before testing the APIs.

Eureka is also useful during a demo because it visually proves that the system is not one application. You can open `http://localhost:8761` and show each registered microservice. That is a strong evaluation point because it demonstrates service discovery rather than only separate folders in a repository.

```text
Service startup:
payment-service -> registers as PAYMENT-SERVICE -> Eureka dashboard

Service lookup:
gateway/Feign -> asks Eureka where PAYMENT-SERVICE is -> routes request
```

### 4. User Service

**Port**: `8081`

The user service owns authentication, authorization, profile data, and admin user management.

This is one of the most important services because all protected workflows depend on identity. A user cannot safely initiate recharge, view history, or complete payment unless the backend can identify them. The user service handles that identity problem by validating registration data, hashing passwords, issuing JWT tokens, and storing role information.

The service also handles the first-admin problem. In a fresh deployment, no admin exists yet, so the platform provides `/api/auth/register-first-admin`. Once the first admin is created, administrative operations can be protected by `ROLE_ADMIN`. This is a realistic bootstrapping pattern for systems that require admin management.

The user service does not simply store user records. It enforces important business rules: emails must be valid, mobile numbers must be exactly 10 digits, passwords must satisfy minimum length rules, duplicate users should be rejected, disabled users should not continue using the platform, and admin operations should only be performed by admins.

Internally, the service follows layered architecture. `AuthController` receives HTTP requests, DTOs validate input, `UserService` and `OtpService` handle business logic, repositories talk to `userdb`, and security classes create/validate JWT tokens.

```text
Register/Login request
        |
        v
AuthController
        |
        v
UserService / OtpService
        |
        v
UserRepository / OtpRecordRepository
        |
        v
PostgreSQL userdb
        |
        v
JWT returned to client when authentication succeeds
```

In an interview, describe this service as the identity and access-management boundary of OmniCharge. Other services should not know user passwords. They should trust a valid JWT and enforce authorization based on the user's role.

### 5. Operator Service

**Port**: `8082`

The operator service owns telecom operator and recharge plan data.

The operator service is the catalogue service. A recharge platform cannot work unless users can browse operators and plans. This service stores telecom operators such as Jio or Airtel and the plans available under each operator. Admins manage the catalogue, while normal users browse active records.

This service is separate from recharge service for an important reason. Catalogue data changes for different reasons than recharge transaction data. Admins may update prices, descriptions, validity, or operator status. Recharge history should not be responsible for maintaining that catalogue. By keeping operator and plan data in one service, the design stays cleaner.

The operator service also supports both public and admin views. Public endpoints return active operators and plans, which users need for browsing. Admin endpoints can include inactive operators and can modify the catalogue. This distinction is important because users should not see deactivated operators, but admins still need to manage them.

```text
User browsing plans:
Frontend -> Gateway -> Operator Service -> operatordb -> plan list

Recharge validation:
Recharge Service -> Feign -> Operator Service -> plan details
```

When explaining this in an interview, emphasize that operator service is the source of truth for plan data. Recharge service calls it through Feign and then stores a snapshot in recharge history.

### 6. Recharge Service

**Port**: `8083`

The recharge service owns the recharge lifecycle.

The recharge service is the business-order service. When a user chooses a mobile number, plan, and payment method, the recharge service creates a record that represents the user's intention to recharge. The first status is `PENDING`, because the user has not completed payment yet.

The first important rule is plan validation. The recharge service does not blindly trust the `planId` sent by the frontend. It calls the operator service through a Feign client to confirm that the plan exists and to retrieve the current plan details. If the plan is invalid or operator service is unavailable, the recharge should not be created as if everything is normal.

The second important rule is state management. A recharge can be `PENDING`, `SUCCESS`, `FAILED`, or `CANCELLED`. Only pending recharges should be cancellable. This prevents a user from cancelling a recharge that has already succeeded.

The third important rule is history accuracy. The recharge record stores the operator name, plan name, amount, and validity at the time of creation. That means if an admin later changes a plan price, the old recharge history still displays the original purchase details.

```text
Recharge initiation:
1. Receive mobile number, user ID, plan ID, payment method.
2. Ask operator service for plan details.
3. Save recharge as PENDING.
4. Publish notification event.
5. Return recharge ID to user.
```

This service is a strong microservice example because it uses both Feign and RabbitMQ. Feign is used when the service needs immediate plan data. RabbitMQ is used when the service only needs to notify another service about something that happened.

### 7. Payment Service

**Port**: `8085`

The payment service owns payment initiation, OTP generation, OTP verification, transaction status, and payment revenue data.

The payment service is the financial transaction boundary of the system. It is intentionally separate from recharge service because payment rules are different from recharge rules. A recharge is an order-like record; a payment is a transaction-like record. Keeping them separate makes it easier to reason about failures, retries, OTP validation, revenue reporting, and future payment gateway integration.

Payment is implemented as a two-step flow. The first endpoint, `/api/payments/initiate`, creates a pending payment and generates an OTP. The second endpoint, `/api/payments/verify-otp`, completes the payment only when the OTP is correct and not expired. This is more realistic than automatically marking the payment successful as soon as the user clicks pay.

The payment service uses `SecureRandom` to generate OTPs. This matters because OTP generation is security-sensitive. A predictable OTP would be a serious weakness. The service also sets a five-minute expiry time and clears OTP data after success.

```text
Payment initiation:
PENDING payment + transaction ID + OTP + expiry

Payment verification:
payment exists?
payment is PENDING?
OTP not expired?
OTP matches?
If yes, mark SUCCESS and clear OTP.
```

The payment service also publishes two types of notification events: OTP generated and payment successful. It does not send the notification directly. That keeps transaction logic separate from delivery logic.

### 8. Notification Service

**Port**: `8084`

The notification service consumes notification events and stores notification history.

The notification service is the communication boundary of the system. It receives events from RabbitMQ and converts them into stored notification records. In the demo environment, it can print OTP and success messages to logs so the tester can complete the flow. In a production version, the same service could connect to real SMS, email, or push providers.

This service exists because notification delivery should not block payment or recharge operations. If an email provider is slow, the payment service should not wait indefinitely. Instead, payment service publishes an event and continues. Notification service consumes the event and handles delivery separately.

It also stores notification history. That is why the frontend can show notifications by user, unread notification count, notifications by mobile number, and filters by type such as SMS or EMAIL.

```text
Payment Service publishes OTP event
        |
        v
RabbitMQ queue
        |
        v
NotificationListener
        |
        v
NotificationService saves notification
        |
        v
User can view notification history
```

In an interview, the important point is decoupling. Notification service is a consumer of events, not a required synchronous dependency for transaction success.

### 9. Frontend

**Port**: `5173`

The frontend is a modern React/Vite Single Page Application (SPA) served through Docker.

The frontend is not just a static page. It is a client application that represents the full user and admin experience. Users can register, log in, browse plans, start a recharge, complete OTP payment, view history, and read notifications. Admins can manage users, operators, plans, payments, recharges, notifications, and API testing workflows.

The frontend uses a service-layer pattern similar to the backend. API calls are grouped into files such as `authService.js`, `operatorService.js`, `rechargeService.js`, `paymentService.js`, and `notificationService.js`. This keeps HTTP logic out of page components and makes the frontend easier to maintain.

Redux Toolkit manages shared application state. Authentication state, user role, operator data, recharge state, payment state, notification state, and dashboard data are shared across different pages. Protected routes ensure only logged-in users access user pages, while admin routes ensure only admins access admin pages.

```text
React page
   |
   v
Redux slice / service function
   |
   v
Axios API layer
   |
   v
API Gateway at localhost:8080
   |
   v
Backend microservice
```

In an interview, explain that the frontend completes the system story. The backend provides distributed services, and the frontend proves those APIs can be consumed through real user and admin workflows.

---

## Service Communication Flow

### Synchronous Communication: Feign Client over HTTP

```mermaid
sequenceDiagram
    participant RS as Recharge Service
    participant OS as Operator Service
    
    RS->>OS: HTTP GET /api/operators/plans/1
    Note over RS,OS: Give me plan details for planId=1
    OS-->>RS: Response (planName, price, validity)
```

The recharge service calls the operator service before creating a recharge so it can validate that the selected plan exists and fetch the plan price, name, operator, and validity.

### Asynchronous Communication: RabbitMQ

```mermaid
flowchart LR
    PS[Payment Service] -- publish --> RMQ((RabbitMQ Exchange))
    RS[Recharge Service] -- publish --> RMQ
    RMQ -- queue --> NS[Notification Service]
    NS -- consume --> DB[(Console + DB)]
    
    classDef service fill:#2563eb,stroke:#1e3a8a,color:#ffffff,stroke-width:2px
    classDef broker fill:#f59e0b,stroke:#b45309,color:#ffffff,stroke-width:2px
    classDef database fill:#0f766e,stroke:#134e4a,color:#ffffff,stroke-width:2px
    
    class PS,RS,NS service
    class RMQ broker
    class DB database
```

Payment and recharge actions should not wait for notification delivery. RabbitMQ lets the main transaction complete quickly while notification processing happens in the background.

---

## Two-Step Payment Flow

Payment is intentionally not automatic. The user must complete it with OTP verification.

```mermaid
flowchart TD
    %% Step 1
    subgraph Step1 [Step 1: Initiate Recharge]
        A1(POST /api/recharges/initiate) --> A2(Validate selected plan through Operator Service)
        A2 --> A3(Save recharge as PENDING)
        A3 --> A4(Publish recharge notification event)
        A4 --> A5([Return rechargeId])
    end

    %% Step 2
    subgraph Step2 [Step 2: Initiate Payment]
        B1(POST /api/payments/initiate) --> B2(Create PENDING payment)
        B2 --> B3(Generate 6-digit OTP with SecureRandom)
        B3 --> B4(Publish OTP notification event)
        B4 --> B5([Return paymentId and transactionId])
    end

    %% Step 3
    subgraph Step3 [Step 3: Verify OTP]
        C1(POST /api/payments/verify-otp) --> C2(Check payment is PENDING)
        C2 --> C3(Check OTP has not expired)
        C3 --> C4(Check OTP matches)
        C4 --> C5(Update payment status to SUCCESS)
        C5 --> C6(Publish success notification event)
        C6 --> C7([Return completed payment details])
    end

    Step1 --> Step2 --> Step3
    
    classDef endpoint fill:#4f46e5,stroke:#312e81,color:#ffffff,stroke-width:2px
    class A1,B1,C1 endpoint
```

### Where to Get the OTP

The OTP is printed in the `notification-service` logs:

```powershell
docker logs -f omnicharge-notification-service
```

Example:

```text
------------------------------------------------------------
  OMNICHARGE NOTIFICATION [SMS]
------------------------------------------------------------
  To:       9876543210
  Status:   SENT
  Message:  OmniCharge: Your OTP for UPI payment is 483921.
------------------------------------------------------------
```

Use the actual 6-digit OTP from your logs in `/api/payments/verify-otp`.

---

## Database Design and ER Diagrams

OmniCharge uses one PostgreSQL container with separate databases for service ownership:

- `userdb`
- `operatordb`
- `rechargedb`
- `paymentdb`
- `notificationdb`

### User Database

```text
+----------------------+
| users                |
+----------------------+
| id (PK)              |
| email (UNIQUE)       |
| password (BCrypt)    |
| full_name            |
| mobile_number        |
| role                 |
| enabled              |
| created_at           |
| updated_at           |
+----------------------+
```

### Operator Database

```text
+------------------+         +---------------------+
| operators        |         | recharge_plans      |
+------------------+         +---------------------+
| id (PK)          |<------  | id (PK)             |
| name             |         | operator_id (FK)    |
| code             |         | plan_name           |
| active           |         | price               |
+------------------+         | validity_days       |
                             | description         |
                             | active              |
                             +---------------------+
```

### Recharge Database

```text
+----------------------+
| recharges            |
+----------------------+
| id (PK)              |
| user_id              |
| mobile_number        |
| operator_id          |
| operator_name        |
| plan_id              |
| plan_name            |
| amount               |
| validity_days        |
| payment_method       |
| status               |
| recharge_date        |
| updated_at           |
+----------------------+
```

### Payment Database

```text
+-------------------------------+
| payments                      |
+-------------------------------+
| id (PK)                       |
| transaction_id (UNIQUE)       |
| user_id                       |
| recharge_id                   |
| amount                        |
| mobile_number                 |
| status                        |
| payment_method                |
| otp                           |
| otp_expiry                    |
| failure_reason                |
| created_at                    |
| updated_at                    |
+-------------------------------+
```

### Notification Database

```text
+----------------------+
| notifications        |
+----------------------+
| id (PK)              |
| user_id              |
| mobile_number        |
| message              |
| type                 |
| status               |
| read_status          |
| sent_at              |
+----------------------+
```

---

## Prerequisites

Before running the project, install and verify:

1. **Docker Desktop**
   - Download from <https://www.docker.com/products/docker-desktop/>
   - Start Docker Desktop and wait until it says Docker is running.
   - Verify with:

   ```powershell
   docker --version
   ```

2. **Memory**
   - Recommended: at least 8 GB RAM.

3. **Ports**
   - Make sure these ports are free:
   - `5432`, `5672`, `6379`, `8080-8085`, `8761`, `8888`, `9411`, `15672`, `5173`


4. **Optional environment variables**
   - `GMAIL_USERNAME`
   - `GMAIL_APP_PASSWORD`
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_PHONE_NUMBER`

---

## Docker Desktop Recovery on Windows

If Docker Desktop becomes stuck or containers fail to start, restart Docker and WSL from an Administrator PowerShell.

### Step 1: Open PowerShell as Administrator

Press Windows key, type `PowerShell`, right click, and choose **Run as Administrator**.

Make sure the window title says:

```text
Administrator: Windows PowerShell
```

### Step 2: Stop Docker Processes

```powershell
Stop-Process -Name "Docker Desktop" -Force -ErrorAction SilentlyContinue
Stop-Process -Name "com.docker.backend" -Force -ErrorAction SilentlyContinue
```

### Step 3: Shut Down WSL

```powershell
wsl --shutdown
```

### Step 4: Restart Docker Desktop

```powershell
Start-Sleep -Seconds 5
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

### Step 5: Wait and Check

```powershell
Start-Sleep -Seconds 30
docker ps
```

---

## How to Start the Project

### Step 1: Open Terminal in the Project Folder

```powershell
cd C:\Users\eswar\Documents\omnicharge
```

### Step 2: Build and Start Everything

```powershell
docker-compose up --build
```

This command:

- Downloads required images for PostgreSQL, RabbitMQ, Redis, Zipkin, and service builds.
- Builds all Spring Boot service images.
- Builds the frontend image.
- Creates the Docker network.
- Starts containers in dependency order.

The first run can take 10-15 minutes. Later runs are usually faster.

### Step 3: Wait for Services to Register

Open the Eureka dashboard:

```text
http://localhost:8761
```

Wait until the business services register:

- `USER-SERVICE`
- `OPERATOR-SERVICE`
- `RECHARGE-SERVICE`
- `PAYMENT-SERVICE`
- `NOTIFICATION-SERVICE`

### Step 4: Open Swagger UI

Use the API Gateway Swagger endpoint:

```text
http://localhost:8080/swagger-ui.html
```

### Step 5: Open the Frontend

```text
http://localhost:5173
```

### Stopping the Project

```powershell
docker-compose down
```

### Stopping and Removing All Data

```powershell
docker-compose down -v
```

The `-v` flag removes Docker volumes, including the PostgreSQL data volume.

### Viewing Logs

```powershell
# OTP and SMS output
docker logs -f omnicharge-notification-service

# Payment logs
docker logs -f omnicharge-payment-service

# All logs
docker-compose logs -f
```

### Rebuilding a Single Service

```powershell
docker-compose up --build payment-service
```

---

## Service Ports and URLs

| Service | Port | URL | Purpose |
|---|---:|---|---|
| Frontend | 5173 | http://localhost:5173 | React/Vite UI served from Docker |
| API Gateway | 8080 | http://localhost:8080/swagger-ui.html | Single API entry point |
| User Service | 8081 | http://localhost:8081/swagger-ui/index.html | Registration, login, JWT, user management |
| Operator Service | 8082 | http://localhost:8082/swagger-ui/index.html | Operators and recharge plans |
| Recharge Service | 8083 | http://localhost:8083/swagger-ui/index.html | Recharge processing |
| Notification Service | 8084 | http://localhost:8084/swagger-ui/index.html | Notifications via RabbitMQ |
| Payment Service | 8085 | http://localhost:8085/swagger-ui/index.html | OTP payment processing |
| Config Server | 8888 | http://localhost:8888/actuator/health | Centralized configuration |
| Eureka Dashboard | 8761 | http://localhost:8761 | Service discovery |
| RabbitMQ UI | 15672 | http://localhost:15672 | Message broker UI, guest/guest |
| Zipkin | 9411 | http://localhost:9411 | Distributed tracing |
| PostgreSQL | 5432 | localhost:5432 | Database |
| Redis | 6379 | localhost:6379 | Cache |


Always use `http://localhost:8080` for API testing through the gateway. Direct service ports bypass gateway routing.

---

## API Endpoints

### User Service Endpoints

Base path: `/api/auth`

| # | Method | Endpoint | Auth | Description |
|---:|---|---|---|---|
| 1 | POST | `/register` | Public | Register a normal user |
| 2 | POST | `/login` | Public | Login and receive JWT |
| 3 | POST | `/register-first-admin` | Public | Create the first admin user |
| 4 | POST | `/register-admin` | ADMIN | Create another admin |
| 5 | POST | `/google-login` | Public | Google login endpoint |
| 6 | POST | `/oauth2/google-login` | Public | Alternate Google login endpoint |
| 7 | POST | `/verify-otp` | Public/JWT | Verify user/auth OTP |
| 8 | POST | `/resend-otp` | Public/JWT | Resend OTP |
| 9 | POST | `/otp/send` | Public | Send OTP |
| 10 | POST | `/otp/verify` | Public | Verify OTP |
| 11 | GET | `/profile` | JWT | View own profile |
| 12 | PUT | `/update-profile` | JWT | Update profile |
| 13 | POST | `/forgot-password` | Public | Request password reset token |
| 14 | POST | `/reset-password` | Public | Reset password |
| 15 | PUT | `/update-password` | JWT | Change password |
| 16 | GET | `/users` | ADMIN | List all users |
| 17 | GET | `/users/{id}` | ADMIN | Get user by ID |
| 18 | DELETE | `/users/{id}` | ADMIN | Delete user |
| 19 | PUT | `/users/{id}/toggle-status` | ADMIN | Enable or disable user |
| 20 | GET | `/users/count` | ADMIN | Total user count |
| 21 | GET | `/users/search?email=` | ADMIN | Search users by email |

### Operator Service Endpoints

Base path: `/api/operators`

| # | Method | Endpoint | Auth | Description |
|---:|---|---|---|---|
| 1 | GET | `/` | Public | List active operators |
| 2 | GET | `/{id}` | Public | Get operator by ID |
| 3 | GET | `/{id}/plans` | Public | Get plans for operator |
| 4 | GET | `/plans/{planId}` | Public | Get single plan |
| 5 | GET | `/plans` | Public | All plans |
| 6 | POST | `/add` | ADMIN | Add operator |
| 7 | POST | `/{id}/plans/add` | ADMIN | Add plan to operator |
| 8 | PUT | `/{id}/update` | ADMIN | Update operator |
| 9 | PUT | `/plans/{planId}/update` | ADMIN | Update plan |
| 10 | PUT | `/{id}/activate` | ADMIN | Activate operator |
| 11 | DELETE | `/{id}/deactivate` | ADMIN | Soft delete/deactivate operator |
| 12 | DELETE | `/{id}/delete` | ADMIN | Hard delete operator |
| 13 | DELETE | `/plans/{planId}/delete` | ADMIN | Delete plan |
| 14 | GET | `/admin/all` | ADMIN | Admin list of all operators |
| 15 | GET | `/admin/search` | ADMIN | Admin search |
| 16 | GET | `/search?name=` | Public | Search active operators |
| 17 | GET | `/count` | Public | Active operator count |

### Recharge Service Endpoints

Base path: `/api/recharges`

| # | Method | Endpoint | Auth | Description |
|---:|---|---|---|---|
| 1 | POST | `/initiate` | JWT | Initiate recharge |
| 2 | GET | `/{id}` | JWT | Get recharge by ID |
| 3 | GET | `/user/{userId}` | JWT | Recharge history |
| 4 | GET | `/mobile/{mobile}` | JWT | Recharges by mobile number |
| 5 | PUT | `/{id}/cancel` | JWT | Cancel pending recharge |
| 6 | PUT | `/{id}/status` | JWT | Update recharge status |
| 7 | GET | `/status/{status}` | ADMIN | Filter by status |
| 8 | GET | `/operator/{operatorName}` | JWT | Filter by operator |
| 9 | GET | `/recent` | JWT | Recent recharges |
| 10 | GET | `/` | ADMIN | All recharges |
| 11 | DELETE | `/{id}` | ADMIN | Delete recharge record |
| 12 | GET | `/count` | ADMIN | Recharge count |
| 13 | GET | `/revenue` | ADMIN | Revenue statistics |

### Payment Service Endpoints

Base path: `/api/payments`

| # | Method | Endpoint | Auth | Description |
|---:|---|---|---|---|
| 1 | POST | `/initiate` | JWT | Create payment and send OTP |
| 2 | POST | `/verify-otp` | JWT | Verify OTP and complete payment |
| 3 | GET | `/{id}` | JWT | Get payment by ID |
| 4 | GET | `/user/{userId}` | JWT | Payment history |
| 5 | GET | `/transaction/{txnId}` | JWT | Find by transaction ID |
| 6 | GET | `/recharge/{rechargeId}` | JWT | Find payment by recharge |
| 7 | GET | `/status/{status}` | ADMIN | Filter by status |
| 8 | GET | `/method/{method}` | ADMIN | Filter by method |
| 9 | GET | `/` | ADMIN | All payments |
| 10 | DELETE | `/{id}` | ADMIN | Delete payment |
| 11 | GET | `/count` | ADMIN | Payment count |
| 12 | GET | `/revenue` | ADMIN | Revenue statistics |

### Notification Service Endpoints

Base path: `/api/notifications`

| # | Method | Endpoint | Auth | Description |
|---:|---|---|---|---|
| 1 | POST | `/send` | Internal | Send notification |
| 2 | GET | `/{id}` | JWT | Get notification by ID |
| 3 | GET | `/user/{userId}` | JWT | Notifications for user |
| 4 | GET | `/mobile/{mobile}` | JWT | Notifications by mobile |
| 5 | GET | `/type/{type}` | JWT | Filter by type |
| 6 | GET | `/unread/user/{userId}` | JWT | Unread notifications |
| 7 | GET | `/unread/count/{userId}` | JWT | Unread count |
| 8 | PUT | `/{id}/mark-read` | JWT | Mark as read |
| 9 | DELETE | `/{id}` | ADMIN | Delete notification |
| 10 | DELETE | `/user/{userId}/clear` | JWT | Clear user notifications |
| 11 | GET | `/` | ADMIN | All notifications |
| 12 | GET | `/count` | ADMIN | Notification count |

The backend exposes more than 70 mapped endpoints across the business services, including the additional OTP and Google-auth routes in `user-service`.

---

## Complete Test Flows

Use Swagger at `http://localhost:8080/swagger-ui.html` or Postman. For JWT-protected APIs, add this header:

```http
Authorization: Bearer YOUR_TOKEN_HERE
```

### Flow 1: Create the First Admin

```http
POST http://localhost:8080/api/auth/register-first-admin
Content-Type: application/json

{
  "fullName": "Admin User",
  "email": "admin@omnicharge.com",
  "password": "admin123",
  "mobileNumber": "9000000001"
}
```

Expected result: `201 Created` with a JWT token. Save it as `ADMIN_TOKEN`.

### Flow 2: Register a Normal User

```http
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "fullName": "Rahul Kumar",
  "email": "rahul@gmail.com",
  "password": "user123",
  "mobileNumber": "9876543210"
}
```

Expected result: `201 Created` with JWT token. Save it as `USER_TOKEN`.

### Flow 3: Login

```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "rahul@gmail.com",
  "password": "user123"
}
```

### Flow 4: Admin Adds Operators

```http
POST http://localhost:8080/api/operators/add?name=Jio&code=JIO
Authorization: Bearer ADMIN_TOKEN

POST http://localhost:8080/api/operators/add?name=Airtel&code=AIRTEL
Authorization: Bearer ADMIN_TOKEN
```

### Flow 5: Admin Adds Plans

```http
POST http://localhost:8080/api/operators/1/plans/add?planName=Jio Unlimited 84&price=299&validityDays=84&description=Unlimited calls + 2GB/day
Authorization: Bearer ADMIN_TOKEN

POST http://localhost:8080/api/operators/2/plans/add?planName=Airtel Smart 56&price=479&validityDays=56&description=Unlimited calls + 1.5GB/day
Authorization: Bearer ADMIN_TOKEN
```

### Flow 6: User Browses Operators and Plans

```http
GET http://localhost:8080/api/operators
GET http://localhost:8080/api/operators/1/plans
GET http://localhost:8080/api/operators/plans
```

### Flow 7: User Initiates Recharge

```http
POST http://localhost:8080/api/recharges/initiate
Authorization: Bearer USER_TOKEN
Content-Type: application/json

{
  "userId": 2,
  "mobileNumber": "9876543210",
  "planId": 1,
  "paymentMethod": "UPI"
}
```

Expected result: recharge created with `PENDING` status. Save the returned `rechargeId`.

### Flow 8: User Initiates Payment

```http
POST http://localhost:8080/api/payments/initiate
Authorization: Bearer USER_TOKEN
Content-Type: application/json

{
  "userId": 2,
  "rechargeId": 1,
  "amount": 299,
  "mobileNumber": "9876543210",
  "paymentMethod": "UPI"
}
```

Expected result: payment created with `PENDING` status and OTP sent through notification logs.

Check OTP:

```powershell
docker logs -f omnicharge-notification-service
```

### Flow 9: Verify OTP

```http
POST http://localhost:8080/api/payments/verify-otp
Authorization: Bearer USER_TOKEN
Content-Type: application/json

{
  "paymentId": 1,
  "otp": "483921"
}
```

Use the real OTP from the logs. Expected result: payment status changes to `SUCCESS`.

### Flow 10: View Recharge History

```http
GET http://localhost:8080/api/recharges/user/2
Authorization: Bearer USER_TOKEN
```

The first call may read from PostgreSQL. Repeated calls can be served faster through Redis caching.

### Flow 11: View Payment History

```http
GET http://localhost:8080/api/payments/user/2
Authorization: Bearer USER_TOKEN
```

### Flow 12: View Notifications

```http
GET http://localhost:8080/api/notifications/user/2
Authorization: Bearer USER_TOKEN
```

### Flow 13: Mark Notification as Read

```http
PUT http://localhost:8080/api/notifications/1/mark-read
Authorization: Bearer USER_TOKEN
```

### Flow 14: Invalid OTP Test

```http
POST http://localhost:8080/api/payments/verify-otp
Authorization: Bearer USER_TOKEN
Content-Type: application/json

{
  "paymentId": 1,
  "otp": "000000"
}
```

Expected result: a `400` style validation response or service error indicating invalid OTP.

### Flow 15: Cancel Pending Recharge

```http
PUT http://localhost:8080/api/recharges/2/cancel
Authorization: Bearer USER_TOKEN
```

Expected result: pending recharge status changes to `CANCELLED`.

### Flow 16: Admin Revenue Dashboard

```http
GET http://localhost:8080/api/payments/revenue
Authorization: Bearer ADMIN_TOKEN

GET http://localhost:8080/api/recharges/revenue
Authorization: Bearer ADMIN_TOKEN
```

### Flow 17: Admin User Management

```http
GET http://localhost:8080/api/auth/users
GET http://localhost:8080/api/auth/users/2
PUT http://localhost:8080/api/auth/users/2/toggle-status
GET http://localhost:8080/api/auth/users/count
GET http://localhost:8080/api/auth/users/search?email=rahul
Authorization: Bearer ADMIN_TOKEN
```

### Flow 18: Operator Management

```http
PUT http://localhost:8080/api/operators/1/update?name=Reliance Jio&code=RJIO
DELETE http://localhost:8080/api/operators/1/deactivate
PUT http://localhost:8080/api/operators/1/activate
Authorization: Bearer ADMIN_TOKEN
```

### Flow 19: Password Management

```http
PUT http://localhost:8080/api/auth/update-password
Authorization: Bearer USER_TOKEN
Content-Type: application/json

{
  "currentPassword": "user123",
  "newPassword": "newpass123"
}
```

### Flow 20: Search and Filter

```http
GET http://localhost:8080/api/operators/search?name=Jio
GET http://localhost:8080/api/payments/status/SUCCESS
GET http://localhost:8080/api/recharges/operator/Jio
GET http://localhost:8080/api/notifications/type/SMS
```

### Flow 21: Unread Notifications

```http
GET http://localhost:8080/api/notifications/unread/user/2
GET http://localhost:8080/api/notifications/unread/count/2
Authorization: Bearer USER_TOKEN
```

### Flow 22: Verify Data in PostgreSQL

```powershell
docker exec -it omnicharge-postgres psql -U postgres -d userdb -c "SELECT id, email, full_name, role, enabled FROM users;"
docker exec -it omnicharge-postgres psql -U postgres -d paymentdb -c "SELECT id, transaction_id, amount, status, payment_method FROM payments;"
docker exec -it omnicharge-postgres psql -U postgres -d notificationdb -c "SELECT id, mobile_number, message, type, read_status FROM notifications;"
```

---

## How to Check Database Data

### Method 1: Docker Exec

```powershell
docker exec -it omnicharge-postgres psql -U postgres
```

Inside `psql`:

```sql
\l
\c userdb
\dt
SELECT * FROM users;
\c paymentdb
SELECT * FROM payments;
\q
```

### Method 2: Admin API Endpoints

- `GET /api/auth/users`
- `GET /api/operators`
- `GET /api/recharges`
- `GET /api/payments`
- `GET /api/notifications`

---

## Key Concepts Explained

### JWT Authentication

JWT is a signed token returned after login. The client sends it in this header:

```http
Authorization: Bearer TOKEN
```

Each protected service can validate the token and identify the user and role without asking for the password again.

### Redis Caching

Redis stores frequently accessed data in memory. This is useful for repeated reads such as operator data, plans, and recharge history.

When data changes, cache entries should be evicted so users do not see stale results.

### Circuit Breaker

Circuit breakers prevent cascading failures. For example, if the operator service is down, recharge service should fail quickly with a useful fallback instead of waiting on repeated timeouts.

### SecureRandom vs Random

OTP generation should use `SecureRandom` because normal `Random` is predictable. For payment OTPs, predictability is a security risk.

### Feign Request Interceptor

Feign clients help one service call another service through HTTP. A request interceptor can forward the JWT token from the original request so downstream services can still authorize the operation.

### RabbitMQ Notifications

RabbitMQ decouples payment/recharge success from notification sending. Even if notification handling is delayed, the payment transaction can still complete.

---

## Unit Testing

Unit tests verify individual service methods without starting the full application, database, RabbitMQ, Redis, or network dependencies.

### Testing Methodology

- **Framework**: JUnit 5 + Mockito.
- **Mockito extension**: `@ExtendWith(MockitoExtension.class)`.
- **Mock maker**: Inline mock-maker where needed for Java 17+ compatibility.
- **Strictness**: Lenient stubbing can be used when shared setup data is reused across many tests.
- **Pattern**: Arrange, Act, Assert.
- **Scope**: Pure unit tests. They do not start Spring Boot, PostgreSQL, RabbitMQ, Redis, Eureka, or Docker.
- **Mocks**: Repositories, Feign clients, notification publishers, encoders, token utilities, and external collaborators.
- **Goal**: Validate happy paths, edge cases, exception flows, resilience behavior, and side effects.

### Test Summary

The project is designed around focused service-layer unit tests. The expected test coverage plan is:

| Service | Test Class | Tests | Coverage Areas |
|---|---|---:|---|
| User | `UserServiceTest` | 31 | register, login, profile, update profile, admin registration, password reset/update, admin operations, utility methods |
| Payment | `PaymentServiceTest` | 25 | initiate payment, verify OTP, query methods, delete, revenue, count |
| Recharge | `RechargeServiceTest` | 25 | initiate recharge, cancel recharge, update status, query methods, admin/utility methods |
| Operator | `OperatorServiceTest` | 23 | operator CRUD, status toggle, plan CRUD, search, utility methods |
| Notification | `NotificationServiceTest` | 23 | send notification, user/mobile lookup, type/status filters, read status, delete, clear, utility methods |
| Total | 5 test classes | 127 | Public service behavior across all business services |

### What the Tests Prove

#### Happy Path Tests

These verify that valid inputs produce the expected result:

- User registers with unique email and mobile number.
- User logs in with valid credentials and receives a JWT.
- Admin creates operators and plans.
- Recharge is created as `PENDING` when the plan is valid.
- Payment initiation generates a pending payment and OTP.
- Correct OTP changes payment status to `SUCCESS`.

#### Error and Edge Case Tests

These verify that invalid inputs fail safely:

- Duplicate email registration fails.
- Disabled user login fails.
- Invalid password fails.
- Non-existent user/operator/plan/payment lookup fails.
- Invalid payment method fails.
- Invalid OTP fails.
- Expired OTP marks payment as failed before throwing an error.

#### Resilience Tests

These verify that non-critical dependency failures do not break the main transaction:

- RabbitMQ failure during recharge notification does not stop recharge creation.
- RabbitMQ failure during payment notification does not stop payment initiation.
- Feign failure can be handled through fallback behavior where configured.

#### Side-Effect Verification Tests

Mockito `verify()` checks that important actions happened:

- Passwords are encoded before saving.
- Repositories save entities only when validation passes.
- Delete methods call repository delete operations.
- Notification publisher methods are called when expected.
- Failed validation does not save incorrect data.

### Running Tests for One Service

```powershell
cd user-service
mvn test
```

### Running Tests for All Business Services

```powershell
cd C:\Users\eswar\Documents\omnicharge

cd user-service
mvn test
cd ..

cd operator-service
mvn test
cd ..

cd recharge-service
mvn test
cd ..

cd payment-service
mvn test
cd ..

cd notification-service
mvn test
cd ..
```

### Running Coverage

```powershell
cd payment-service
mvn clean verify
```

JaCoCo reports, when configured by the service, are generated under:

```text
target/site/jacoco/index.html
```

### Important Docker Build Note

If Docker builds fail because tests are still being compiled, use `-Dmaven.test.skip=true` in Dockerfiles rather than `-DskipTests`.

```dockerfile
# Recommended for Docker image builds when tests should be fully skipped
RUN mvn clean package -Dmaven.test.skip=true -B --no-transfer-progress
```

Difference:

- `-DskipTests`: compiles tests but skips execution.
- `-Dmaven.test.skip=true`: skips test compilation and execution.

---

## Advanced Fault Tolerance and Testing

### Active Profiles

Tests can use Spring profiles such as `test` with `application-test.yml` files under `src/test/resources`.

Why this matters:

- Test settings do not clash with production settings.
- Logs can be simplified for tests.
- External-service properties can be overridden.
- Unit tests stay isolated from Docker infrastructure.

### Deadlock Recovery

Database deadlocks can happen under concurrent transaction pressure. A centralized exception handler can translate lock errors such as `CannotAcquireLockException` into a graceful `409 Conflict` response.

In a real payment/recharge system, two transactions may compete for the same database rows. Instead of exposing a raw database exception, the API should return a stable error response that tells the client the operation conflicted and can be retried.

### Circuit Breaker Fallbacks

Critical Feign calls should use Resilience4J fallback methods so service failures do not freeze the caller or cause a wider outage.

Example:

```text
Recharge Service needs plan details
        |
        v
Operator Service is down
        |
        v
Circuit breaker opens after failures
        |
        v
Fallback returns a controlled error quickly
```

This keeps the recharge service responsive even when the operator service has a problem.

---

## Troubleshooting

### Docker Build Fails with Test Compilation Error

If you see test compilation failures during Docker image builds, verify Dockerfiles use:

```dockerfile
RUN mvn clean package -Dmaven.test.skip=true -B --no-transfer-progress
```

### Docker Build Fails Generally

```powershell
docker-compose down -v
docker system prune -f
docker-compose up --build
```

### Service Not Showing in Eureka

- Wait 2-3 minutes after startup.
- Check logs:

```powershell
docker logs omnicharge-user-service
docker logs omnicharge-config-server
docker logs omnicharge-discovery-server
```

### Connection Refused Errors

- Make sure Docker Desktop is running.
- Make sure dependent services have finished starting.
- Check whether ports are already in use.
- Use `docker ps` to confirm containers are running.

### RabbitMQ Not Delivering Messages

Open RabbitMQ UI:

```text
http://localhost:15672
```

Login:

```text
guest / guest
```

Check queues and exchanges for notification routing.

### OTP Not Appearing

```powershell
docker logs -f omnicharge-notification-service
```

If nothing appears, wait for RabbitMQ and notification service to become healthy, then initiate payment again.

### Swagger Not Opening

- Gateway Swagger: `http://localhost:8080/swagger-ui.html`
- Direct service Swagger: `http://localhost:8081/swagger-ui/index.html`, etc.
- If gateway Swagger is down, check:

```powershell
docker logs omnicharge-api-gateway
```

### Clean Restart

```powershell
docker-compose down -v
docker-compose up --build
```

---

## Project Structure

```text
omnicharge/
|-- api-gateway/                 # Routes requests on port 8080
|-- config-server/               # Centralized config on port 8888
|-- discovery-server/            # Eureka registry on port 8761
|-- frontend/                    # React/Vite frontend, exposed on port 5173
|-- user-service/                # Auth and user management on port 8081
|   |-- src/main/java/.../
|   |   |-- controller/          # REST controllers
|   |   |-- service/             # Business logic
|   |   |-- repository/          # Database repositories
|   |   |-- entity/              # JPA entities
|   |   |-- dto/                 # Request/response DTOs
|   |   |-- security/            # JWT and Spring Security
|   |   |-- exception/           # Global exception handling
|   |   +-- config/              # Swagger and app config
|   +-- src/test/java/.../       # Unit tests
|-- operator-service/            # Operators and plans on port 8082
|-- recharge-service/            # Recharge workflow on port 8083
|-- payment-service/             # OTP payments on port 8085
|-- notification-service/        # Notifications on port 8084
|-- docker-compose.yml           # Runs the full stack
|-- init-db.sh                   # Creates PostgreSQL databases
|-- COMPLETE_MASTER_GUIDE.md     # Extra deep documentation
|-- COMPREHENSIVE_PROJECT_GUIDE.md
|-- FLOWS_DIAGRAMS_USECASES.md
+-- README.md                    # Main project README
```

---

## OOP Concepts in This Project

This section maps the four pillars of Object-Oriented Programming to actual code in OmniCharge.

### Encapsulation

Every JPA entity uses `private` fields with controlled access through Lombok `@Data` getters/setters. The internal state is never exposed directly.

```java
// User.java — fields are private, access is through generated getters/setters
@Entity
public class User {
    @Id @GeneratedValue
    private Long id;           // Cannot access directly from outside
    private String email;
    private String password;   // BCrypt hash — never exposed in responses
    private String fullName;
    @Enumerated(EnumType.STRING)
    private Role role;         // ROLE_USER or ROLE_ADMIN
}
```

**Where it appears**: Every `entity/` package — `User.java`, `Operator.java`, `RechargePlan.java`, `Recharge.java`, `Payment.java`, `Notification.java`.

### Abstraction

The `SmsService` interface defines **what** the system can do (send SMS) without specifying **how**. The implementation details are hidden behind the interface.

```java
// SmsService.java — abstract contract
public interface SmsService {
    void sendSms(String mobileNumber, String message);
}
```

**Where it appears**: `user-service/service/SmsService.java`, `JpaRepository` interfaces in every `repository/` package, `ConstraintValidator` interface implemented by `AllowedEmailDomainValidator`.

### Polymorphism

Two classes implement `SmsService` — the system picks the right one at runtime based on environment configuration:

```java
// TwilioSmsService.java — production implementation
public class TwilioSmsService implements SmsService {
    @Override
    public void sendSms(String mobileNumber, String message) {
        // Uses Twilio SDK to send real SMS
        Message.creator(new PhoneNumber(to), new PhoneNumber(from), message).create();
    }
}

// ConsoleSmsService.java — development fallback
public class ConsoleSmsService implements SmsService {
    @Override
    public void sendSms(String mobileNumber, String message) {
        log.info("DEV SMS to: {} — {}", mobileNumber, message);  // Just logs it
    }
}
```

`SmsConfig` decides which implementation to inject using `@ConditionalOnProperty`. The caller (`OtpService`) never knows which one runs — it just calls `smsService.sendSms(...)`.

**Where it appears**: `user-service/service/SmsService.java` → `TwilioSmsService.java` + `ConsoleSmsService.java`, `user-service/config/SmsConfig.java`.

### Inheritance

Spring Data JPA repositories extend `JpaRepository`, inheriting CRUD methods without writing any implementation:

```java
// UserRepository.java — inherits save(), findById(), delete(), etc.
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);   // Custom query — Spring generates the SQL
    boolean existsByEmail(String email);
}
```

**Where it appears**: Every `repository/` package — `UserRepository`, `OperatorRepository`, `RechargePlanRepository`, `RechargeRepository`, `PaymentRepository`, `NotificationRepository`.

### OOP Summary Table

| OOP Pillar | Where in Project | Example |
|---|---|---|
| **Encapsulation** | All entity classes | `private` fields + `@Data` Lombok |
| **Abstraction** | `SmsService` interface, `JpaRepository` | Hides implementation behind contract |
| **Polymorphism** | `TwilioSmsService` vs `ConsoleSmsService` | Same interface, different runtime behavior |
| **Inheritance** | All repository interfaces | `extends JpaRepository<Entity, Long>` |

---

## Global Exception Handler Deep Dive

Every business service has a `GlobalExceptionHandler.java` in its `exception/` package. This class uses `@RestControllerAdvice` to catch exceptions globally — no try-catch blocks needed in controllers.

### How It Works

```mermaid
flowchart LR
    A["Controller throws exception"] --> B["Spring catches it"]
    B --> C["GlobalExceptionHandler matches @ExceptionHandler"]
    C --> D["Returns structured ApiResponse with HTTP status"]
```

### Exception Hierarchy Handled

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    // 1. Validation failures (@Valid on DTOs) → 400
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(...) {
        // Extracts field-level errors: { "email": "must not be blank" }
    }

    // 2. Wrong password → 401
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Object>> handleBadCreds(...) {
        return ResponseEntity.status(UNAUTHORIZED).body(ApiResponse.error("Invalid email or password"));
    }

    // 3. Business logic errors → 400
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse<Object>> handleRuntime(...) {
        return ResponseEntity.badRequest().body(ApiResponse.error(ex.getMessage()));
    }

    // 4. Database deadlocks → 409
    @ExceptionHandler({CannotAcquireLockException.class, PessimisticLockingFailureException.class})
    public ResponseEntity<ApiResponse<Object>> handleDeadlock(...) {
        return ResponseEntity.status(CONFLICT).body(ApiResponse.error("Deadlock detected. Retry."));
    }

    // 5. Catch-all → 500
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleGeneral(...) {
        return ResponseEntity.status(INTERNAL_SERVER_ERROR).body(ApiResponse.error("Something went wrong"));
    }
}
```

### Standard API Response Format

Every endpoint returns the same shape — `ApiResponse<T>`:

```java
public class ApiResponse<T> {
    private boolean success;   // true or false
    private String message;    // human-readable
    private T data;            // payload or error details
}
```

**Present in**: `user-service`, `operator-service`, `recharge-service`, `payment-service`, `notification-service` — each has its own `exception/GlobalExceptionHandler.java`.

---

## Infrastructure and Config Files Reference

| File | Type | What It Does | Why It Exists |
|---|---|---|---|
| `docker-compose.yml` | YAML | Defines all 13 containers, networks, healthchecks, env vars, startup order | One command (`docker-compose up`) starts the entire platform |
| `init-db.sh` | Shell | Creates 5 PostgreSQL databases on first boot | Database-per-service pattern requires separate DBs |
| `.env` | Env | Stores secrets: Gmail credentials, Twilio keys | Keeps sensitive data out of source code |
| `user-service/Dockerfile` | Docker | Builds container from `eclipse-temurin:21-jre-alpine`, copies JAR, exposes port | Packages the service for containerized deployment |
| `operator-service/Dockerfile` | Docker | Same pattern as user-service | Each service has its own container |
| `recharge-service/Dockerfile` | Docker | Same pattern | Independent deployment |
| `payment-service/Dockerfile` | Docker | Same pattern | Independent deployment |
| `notification-service/Dockerfile` | Docker | Same pattern | Independent deployment |
| `api-gateway/Dockerfile` | Docker | Same pattern, exposes port 8080 | Gateway needs its own container |
| `config-server/Dockerfile` | Docker | Same pattern, exposes port 8888 | Config server starts before all others |
| `discovery-server/Dockerfile` | Docker | Same pattern, exposes port 8761 | Eureka needs to be ready for service registration |
| `frontend/Dockerfile` | Docker | Uses `nginx:1.27-alpine`, copies built `dist/` and `nginx.conf` | Serves the React SPA via Nginx in production |
| `frontend/nginx.conf` | Nginx | Configures SPA routing (all paths → `index.html`) | Prevents 404 on page refresh for client-side routes |
| `user-service/pom.xml` | Maven XML | Declares dependencies: Spring Boot, Security, JPA, JWT, Twilio, Zipkin, Swagger, Lombok, JaCoCo | Maven uses this to download libraries and build the JAR |
| `operator-service/pom.xml` | Maven XML | Similar + Redis cache dependency | Operator service needs Redis for `@Cacheable` |
| `recharge-service/pom.xml` | Maven XML | Similar + RabbitMQ, OpenFeign, Resilience4J | Needs messaging, HTTP client, circuit breaker |
| `payment-service/pom.xml` | Maven XML | Similar + RabbitMQ | Publishes notification events |
| `notification-service/pom.xml` | Maven XML | Similar + RabbitMQ, Mail | Consumes events, sends emails |
| `api-gateway/pom.xml` | Maven XML | Spring Cloud Gateway, Eureka client, Redis rate limiter | Reactive gateway with rate limiting |
| `frontend/package.json` | NPM JSON | React 19, Redux Toolkit, Axios, React Router, Google OAuth | Defines all frontend dependencies and scripts |
| `frontend/vite.config.js` | Vite JS | Dev server proxy to gateway, build config | Proxies `/api` calls to `localhost:8080` during development |

---

## OOP Concepts in This Project

This section maps the four pillars of Object-Oriented Programming to actual code in OmniCharge.

### Encapsulation

Every JPA entity uses `private` fields with controlled access through Lombok `@Data` getters/setters. The internal state is never exposed directly.

```java
// User.java — fields are private, access is through generated getters/setters
@Entity
public class User {
    @Id @GeneratedValue
    private Long id;           // Cannot access directly from outside
    private String email;
    private String password;   // BCrypt hash — never exposed in responses
    private String fullName;
    @Enumerated(EnumType.STRING)
    private Role role;         // ROLE_USER or ROLE_ADMIN
}
```

**Where it appears**: Every `entity/` package — `User.java`, `Operator.java`, `RechargePlan.java`, `Recharge.java`, `Payment.java`, `Notification.java`.

### Abstraction

The `SmsService` interface defines **what** the system can do (send SMS) without specifying **how**. The implementation details are hidden behind the interface.

```java
// SmsService.java — abstract contract
public interface SmsService {
    void sendSms(String mobileNumber, String message);
}
```

**Where it appears**: `user-service/service/SmsService.java`, `JpaRepository` interfaces in every `repository/` package, `ConstraintValidator` interface implemented by `AllowedEmailDomainValidator`.

### Polymorphism

Two classes implement `SmsService` — the system picks the right one at runtime based on environment configuration:

```java
// TwilioSmsService.java — production implementation
public class TwilioSmsService implements SmsService {
    @Override
    public void sendSms(String mobileNumber, String message) {
        // Uses Twilio SDK to send real SMS
        Message.creator(new PhoneNumber(toUrl), new PhoneNumber(fromNumber), message).create();
    }
}

// ConsoleSmsService.java — development fallback
public class ConsoleSmsService implements SmsService {
    @Override
    public void sendSms(String mobileNumber, String message) {
        log.info("DEV SMS to: {} — {}", mobileNumber, message);  // Just logs it
    }
}
```

`SmsConfig` decides which implementation to inject using `@ConditionalOnProperty`. The caller (`OtpService`) never knows which one runs — it just calls `smsService.sendSms(...)`.

**Where it appears**: `user-service/service/SmsService.java` → `TwilioSmsService.java` + `ConsoleSmsService.java`, `user-service/config/SmsConfig.java`.

### Inheritance

Spring Data JPA repositories extend `JpaRepository`, inheriting CRUD methods without writing any implementation:

```java
// UserRepository.java — inherits save(), findById(), delete(), etc.
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);   // Custom query — Spring generates the SQL
    boolean existsByEmail(String email);
}
```

**Where it appears**: Every `repository/` package — `UserRepository`, `OperatorRepository`, `RechargePlanRepository`, `RechargeRepository`, `PaymentRepository`, `NotificationRepository`.

### OOP Summary Table

| OOP Pillar | Where in Project | Example |
|---|---|---|
| **Encapsulation** | All entity classes | `private` fields + `@Data` Lombok |
| **Abstraction** | `SmsService` interface, `JpaRepository` | Hides implementation behind contract |
| **Polymorphism** | `TwilioSmsService` vs `ConsoleSmsService` | Same interface, different runtime behavior |
| **Inheritance** | All repository interfaces | `extends JpaRepository<Entity, Long>` |

---

## Global Exception Handler Deep Dive

Every business service has a `GlobalExceptionHandler.java` in its `exception/` package. This class uses `@RestControllerAdvice` to catch exceptions globally — no try-catch blocks needed in controllers.

### How It Works

```mermaid
flowchart LR
    A["Controller throws exception"] --> B["Spring catches it"]
    B --> C["GlobalExceptionHandler matches @ExceptionHandler"]
    C --> D["Returns structured ApiResponse with HTTP status"]
```

### Exception Hierarchy Handled

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    // 1. Validation failures (@Valid on DTOs) → 400
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(...) {
        // Extracts field-level errors: { "email": "must not be blank" }
    }

    // 2. Wrong password → 401
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Object>> handleBadCreds(...) {
        return ResponseEntity.status(UNAUTHORIZED).body(ApiResponse.error("Invalid email or password"));
    }

    // 3. Business logic errors → 400
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse<Object>> handleRuntime(...) {
        return ResponseEntity.badRequest().body(ApiResponse.error(ex.getMessage()));
    }

    // 4. Database deadlocks → 409
    @ExceptionHandler({CannotAcquireLockException.class, PessimisticLockingFailureException.class})
    public ResponseEntity<ApiResponse<Object>> handleDeadlock(...) {
        return ResponseEntity.status(CONFLICT).body(ApiResponse.error("Deadlock detected. Retry."));
    }

    // 5. Catch-all → 500
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleGeneral(...) {
        return ResponseEntity.status(INTERNAL_SERVER_ERROR).body(ApiResponse.error("Something went wrong"));
    }
}
```

### Standard API Response Format

Every endpoint returns the same shape — `ApiResponse<T>`:

```java
public class ApiResponse<T> {
    private boolean success;   // true or false
    private String message;    // human-readable
    private T data;            // payload or error details
}
```

**Present in**: `user-service`, `operator-service`, `recharge-service`, `payment-service`, `notification-service` — each has its own `exception/GlobalExceptionHandler.java`.

---

## Infrastructure and Config Files Reference

| File | Type | What It Does | Why It Exists |
|---|---|---|---|
| `docker-compose.yml` | YAML | Defines all 13 containers, networks, healthchecks, env vars, startup order | One command (`docker-compose up`) starts the entire platform |
| `init-db.sh` | Shell | Creates 5 PostgreSQL databases on first boot | Database-per-service pattern requires separate DBs |
| `.env` | Env | Stores secrets: Gmail credentials, Twilio keys | Keeps sensitive data out of source code |
| `user-service/Dockerfile` | Docker | Builds container from `eclipse-temurin:21-jre-alpine`, copies JAR, exposes port | Packages the service for containerized deployment |
| `operator-service/Dockerfile` | Docker | Same pattern as user-service | Each service has its own container |
| `recharge-service/Dockerfile` | Docker | Same pattern | Independent deployment |
| `payment-service/Dockerfile` | Docker | Same pattern | Independent deployment |
| `notification-service/Dockerfile` | Docker | Same pattern | Independent deployment |
| `api-gateway/Dockerfile` | Docker | Same pattern, exposes port 8080 | Gateway needs its own container |
| `config-server/Dockerfile` | Docker | Same pattern, exposes port 8888 | Config server starts before all others |
| `discovery-server/Dockerfile` | Docker | Same pattern, exposes port 8761 | Eureka needs to be ready for service registration |
| `frontend/Dockerfile` | Docker | Uses `nginx:1.27-alpine`, copies built `dist/` and `nginx.conf` | Serves the React SPA via Nginx in production |
| `frontend/nginx.conf` | Nginx | Configures SPA routing (all paths → `index.html`) | Prevents 404 on page refresh for client-side routes |
| `user-service/pom.xml` | Maven XML | Declares dependencies: Spring Boot, Security, JPA, JWT, Twilio, Zipkin, Swagger, Lombok, JaCoCo | Maven uses this to download libraries and build the JAR |
| `operator-service/pom.xml` | Maven XML | Similar + Redis cache dependency | Operator service needs Redis for `@Cacheable` |
| `recharge-service/pom.xml` | Maven XML | Similar + RabbitMQ, OpenFeign, Resilience4J | Needs messaging, HTTP client, circuit breaker |
| `payment-service/pom.xml` | Maven XML | Similar + RabbitMQ | Publishes notification events |
| `notification-service/pom.xml` | Maven XML | Similar + RabbitMQ, Mail | Consumes events, sends emails |
| `api-gateway/pom.xml` | Maven XML | Spring Cloud Gateway, Eureka client, Redis rate limiter | Reactive gateway with rate limiting |
| `frontend/package.json` | NPM JSON | React 19, Redux Toolkit, Axios, React Router, Google OAuth | Defines all frontend dependencies and scripts |
| `frontend/vite.config.js` | Vite JS | Dev server proxy to gateway, build config | Proxies `/api` calls to `localhost:8080` during development |

## Backend File-by-File Reference

Every Java file follows standard Clean Architecture principles. Here is the exact breakdown for all microservices.

### User Service (`com.lpu.user_service`)
| File | Layer | What It Does | OOP/Pattern | Key Methods |
|---|---|---|---|---|
| `UserServiceApplication` | Entry | Starts the Spring Boot application | Bootstrapper | `main()` |
| `User` | Entity | Maps to `users` table | Encapsulation | Getters/Setters |
| `OtpRecord` | Entity | Maps to `otp_records` table | Encapsulation | Getters/Setters |
| `UserRepository` | Repository | Database operations for Users | Inheritance | `findByEmail()` |
| `OtpRecordRepository` | Repository | Database operations for OTPs | Inheritance | `findByMobileNumber()` |
| `AuthDtos` | DTO | Registration and Login request objects | Data Transfer Object | N/A |
| `ApiResponse` | DTO | Standardized API JSON wrapper | Generics (`<T>`) | `success()`, `error()` |
| `PaginatedResponse` | DTO | Standardized pagination wrapper | Generics (`<T>`) | `of()` |
| `UserService` | Service | Business logic for users and profiles | Facade Pattern | `register()`, `updateProfile()` |
| `OtpService` | Service | Business logic for mobile OTP login | Dependency Injection | `sendOtp()`, `verifyOtp()` |
| `EmailOtpService` | Service | Sends OTP to email addresses | Dependency Injection | `sendEmailOtp()` |
| `SmsService` | Service | Interface for SMS sending | Abstraction | `sendSms()` |
| `TwilioSmsService` | Service | Twilio implementation | Polymorphism | `sendSms()` |
| `ConsoleSmsService` | Service | Local logging implementation | Polymorphism | `sendSms()` |
| `AuthController` | Controller | Exposes `/api/auth` HTTP endpoints | Controller Pattern | `login()`, `register()` |
| `SecurityConfig` | Security | Configures Spring Security & CORS | Configuration | `securityFilterChain()` |
| `JwtUtil` | Security | Generates and parses JWTs | Utility | `generateToken()`, `extractClaims()` |
| `JwtAuthFilter` | Security | Intercepts HTTP requests to check JWT | Filter Chain | `doFilterInternal()` |
| `UserDetailsServiceImpl`| Security | Loads user from DB for Spring Security | Adapter Pattern | `loadUserByUsername()` |
| `GlobalExceptionHandler`| Exception| Catches all unhandled exceptions globally| `@RestControllerAdvice` | `handleRuntime()` |
| `AuditAspect` | Aspect | Logs execution time for all services | Aspect-Oriented | `logAuditActivity()` |
| `SmsConfig` | Config | Picks Twilio vs Console SMS bean | Factory/Config | `smsService()` |
| `SwaggerConfig` | Config | Sets up OpenAPI documentation | Configuration | `customOpenAPI()` |
| `AllowedEmailDomain` | Validation| Custom `@AllowedEmailDomain` annotation | Annotation | N/A |
| `AllowedEmailDomainValidator`| Validation| Validates emails end with specific domain | Strategy Pattern | `isValid()` |

### Operator Service (`com.lpu.operator_service`)
| File | Layer | What It Does | OOP/Pattern | Key Methods |
|---|---|---|---|---|
| `OperatorServiceApplication`| Entry | Starts the application | Bootstrapper | `main()` |
| `Operator` | Entity | Maps to `operators` table | Encapsulation | Getters/Setters |
| `RechargePlan` | Entity | Maps to `recharge_plans` table | Encapsulation | Getters/Setters |
| `OperatorRepository` | Repository | Database operations for Operators | Inheritance | `findAll()` |
| `RechargePlanRepository`| Repository | Database operations for Plans | Inheritance | `findByOperatorId()` |
| `OperatorDtos` | DTO | Requests and Responses for operator data | Data Transfer Object | N/A |
| `PaginatedResponse` | DTO | Pagination wrapper | Generics | `of()` |
| `OperatorService` | Service | Business logic, caching logic | Facade Pattern | `getAllOperators()` |
| `OperatorController` | Controller | Exposes `/api/operators` HTTP endpoints | Controller Pattern | `getOperators()` |
| `SecurityConfig` | Security | Configures Spring Security | Configuration | `securityFilterChain()` |
| `JwtUtil` | Security | Re-verifies JWTs | Utility | `validateToken()` |
| `JwtAuthFilter` | Security | Intercepts HTTP requests | Filter Chain | `doFilterInternal()` |
| `GlobalExceptionHandler`| Exception| Error handler | `@RestControllerAdvice` | `handleGeneral()` |
| `AuditAspect` | Aspect | Logging | Aspect-Oriented | `logAuditActivity()` |
| `SwaggerConfig` | Config | OpenAPI setup | Configuration | `customOpenAPI()` |
| `CacheConfig` | Config | Redis caching configuration | Configuration | `cacheManager()` |
| `DataSeeder` | Config | Injects initial operators if DB empty | CommandRunner | `run()` |

### Recharge Service (`com.lpu.recharge_service`)
| File | Layer | What It Does | OOP/Pattern | Key Methods |
|---|---|---|---|---|
| `RechargeServiceApplication`| Entry | Starts the application + EnableFeign | Bootstrapper | `main()` |
| `Recharge` | Entity | Maps to `recharges` table | Encapsulation | Getters/Setters |
| `RechargeRepository` | Repository | Database operations for Recharges | Inheritance | `findByUserId()` |
| `RechargeDtos` | DTO | DTOs for recharge creation | Data Transfer Object | N/A |
| `PaginatedResponse` | DTO | Pagination wrapper | Generics | `of()` |
| `RechargeService` | Service | Recharge lifecycle + Feign orchestration | Orchestrator | `initiateRecharge()` |
| `OperatorClient` | Client | Feign interface to call Operator Service | Proxy Pattern | `getPlanById()` |
| `PaymentClient` | Client | Feign interface to call Payment Service | Proxy Pattern | `getPaymentsByRecharge()` |
| `NotificationClient` | Client | Feign interface for instant notifications | Proxy Pattern | `sendEmail()` |
| `RechargeController` | Controller | Exposes `/api/recharges` endpoints | Controller Pattern | `initiate()` |
| `NotificationEvent` | Messaging| Event object sent to RabbitMQ | Data Transfer Object | N/A |
| `RabbitMQConfig` | Config | Defines exchanges, queues, routing keys| Configuration | `notificationQueue()` |
| `RechargeScheduler` | Scheduler| Cron jobs for expiring pending recharges| Scheduled Task | `failExpiredRecharges()` |
| `SecurityConfig` | Security | Configures Spring Security | Configuration | `securityFilterChain()` |
| `JwtUtil` | Security | Validates JWTs | Utility | `validateToken()` |
| `JwtAuthFilter` | Security | Auth middleware | Filter Chain | `doFilterInternal()` |
| `GlobalExceptionHandler`| Exception| Error handler | `@RestControllerAdvice` | `handleException()` |
| `AuditAspect` | Aspect | Logging | Aspect-Oriented | `logAuditActivity()` |
| `SwaggerConfig` | Config | OpenAPI setup | Configuration | `customOpenAPI()` |
| `CacheConfig` | Config | Redis caching configuration | Configuration | `cacheManager()` |

### Payment Service (`com.lpu.payment_service`)
| File | Layer | What It Does | OOP/Pattern | Key Methods |
|---|---|---|---|---|
| `PaymentServiceApplication`| Entry | Starts the application | Bootstrapper | `main()` |
| `Payment` | Entity | Maps to `payments` table | Encapsulation | Getters/Setters |
| `PaymentRepository` | Repository | Database operations for Payments | Inheritance | `findByRechargeId()` |
| `PaymentDtos` | DTO | Payment initiation and verification DTOs | Data Transfer Object | N/A |
| `PaginatedResponse` | DTO | Pagination wrapper | Generics | `of()` |
| `PaymentService` | Service | OTP generation, validation, state machine | State Pattern logic | `initiatePayment()` |
| `PaymentController` | Controller | Exposes `/api/payments` endpoints | Controller Pattern | `verifyOtp()` |
| `NotificationEvent` | Messaging| Event object sent to RabbitMQ | Data Transfer Object | N/A |
| `RabbitMQConfig` | Config | Defines messaging queues | Configuration | `rabbitTemplate()` |
| `SecurityConfig` | Security | Configures Spring Security | Configuration | `securityFilterChain()` |
| `JwtUtil` | Security | Validates JWTs | Utility | `validateToken()` |
| `JwtAuthFilter` | Security | Auth middleware | Filter Chain | `doFilterInternal()` |
| `GlobalExceptionHandler`| Exception| Error handler | `@RestControllerAdvice` | `handleException()` |
| `AuditAspect` | Aspect | Logging | Aspect-Oriented | `logAuditActivity()` |
| `SwaggerConfig` | Config | OpenAPI setup | Configuration | `customOpenAPI()` |

### Notification Service (`com.lpu.notification_service`)
| File | Layer | What It Does | OOP/Pattern | Key Methods |
|---|---|---|---|---|
| `NotificationServiceApplication`| Entry | Starts the application | Bootstrapper | `main()` |
| `Notification` | Entity | Maps to `notifications` table | Encapsulation | Getters/Setters |
| `NotificationRepository`| Repository | Database ops for Notification history | Inheritance | `findByUserId()` |
| `NotificationDtos` | DTO | DTOs for manual notification sending | Data Transfer Object | N/A |
| `NotificationService` | Service | History saving and message construction | Facade | `saveNotification()` |
| `EmailService` | Service | Wrapper around Spring JavaMailSender | Adapter | `sendEmail()` |
| `NotificationListener` | Messaging| Consumes RabbitMQ events asynchronously | Observer Pattern | `handleNotification()` |
| `NotificationEvent` | Messaging| Deserialization target for RabbitMQ | Data Transfer Object | N/A |
| `NotificationController`| Controller | Exposes `/api/notifications` endpoints | Controller Pattern | `getHistory()` |
| `RabbitMQConfig` | Config | Message converter configuration | Configuration | `jacksonConverter()` |
| `SecurityConfig` | Security | Configures Spring Security | Configuration | `securityFilterChain()` |
| `JwtUtil` | Security | Validates JWTs | Utility | `validateToken()` |
| `JwtAuthFilter` | Security | Auth middleware | Filter Chain | `doFilterInternal()` |
| `GlobalExceptionHandler`| Exception| Error handler | `@RestControllerAdvice` | `handleException()` |
| `AuditAspect` | Aspect | Logging | Aspect-Oriented | `logAuditActivity()` |
| `SwaggerConfig` | Config | OpenAPI setup | Configuration | `customOpenAPI()` |

### API Gateway (`com.lpu.api_gateway`)
| File | Layer | What It Does | OOP/Pattern | Key Methods |
|---|---|---|---|---|
| `ApiGatewayApplication` | Entry | Starts the gateway | Bootstrapper | `main()` |
| `RateLimiterConfig` | Config | Redis-based rate limiting rules | Configuration | `redisRateLimiter()` |
| `GlobalErrorWebExceptionHandler`| Exception| Converts Gateway 503s into JSON | Exception Handler | `renderErrorResponse()` |

---

## Frontend File-by-File Reference

The React/Vite frontend uses Redux Toolkit for state management and Axios for API calls.

### Core & Layouts
| File | What It Does |
|---|---|
| `main.jsx` | Mounts the React app, wraps it in GoogleOAuthProvider and Redux Provider |
| `App.jsx` | Defines all routes (`react-router-dom`), applies Layout wrappers |
| `index.css` | Global CSS variables, utility classes, and responsive styles |
| `App.css` | Empty/minimal component styles |
| `layouts/UserLayout.jsx` | Wraps standard user pages, includes standard Navbar |
| `layouts/AdminLayout.jsx` | Wraps admin pages, displays sidebar and header |

### Redux State Management (`redux/`)
| File | What It Does |
|---|---|
| `store.js` | Combines all slices into the global Redux store |
| `slices/authSlice.js` | Manages login state, JWT storage, registration, and Google OAuth |
| `slices/operatorSlice.js`| Fetches and caches operators and recharge plans |
| `slices/rechargeSlice.js`| Manages pending recharges and recharge history |
| `slices/paymentSlice.js` | Manages OTP generation, verification, and payment history |
| `slices/notificationSlice.js`| Fetches notification history and real-time alerts |
| `slices/dashboardSlice.js`| Aggregates data for the User Dashboard overview |
| `slices/profileSlice.js` | Manages user profile fetching and updating |

### API Services (`services/`)
| File | What It Does |
|---|---|
| `api.js` | Base Axios instance, adds JWT interceptor, handles 401 redirects |
| `authService.js` | HTTP calls to `/api/auth` (login, register, forgot password) |
| `operatorService.js` | HTTP calls to `/api/operators` |
| `rechargeService.js` | HTTP calls to `/api/recharges` |
| `paymentService.js` | HTTP calls to `/api/payments` |
| `notificationService.js`| HTTP calls to `/api/notifications` |

### Components (`components/`)
| File | What It Does |
|---|---|
| `common/ProtectedRoute.jsx`| Redirects to login if user is not authenticated |
| `common/AdminRoute.jsx` | Redirects to login if user is not an Admin |
| `layout/Navbar.jsx` | Top navigation bar, shows brand, login status, and notification bell |
| `payment/RechargeModal.jsx`| Popup UI to enter mobile number and confirm recharge |
| `payment/OtpModal.jsx` | Popup UI to enter 6-digit OTP to complete payment |
| `admin/PlanSeeder.jsx` | Button component for admins to auto-seed operator data |

### User Pages (`pages/`)
| File | What It Does |
|---|---|
| `LandingPage.jsx` | Homepage hero section, features list, and signup CTA |
| `Login.jsx` | Email/password login, Google OAuth, and Mobile OTP login |
| `Register.jsx` | User signup form with verification step |
| `ForgotPassword.jsx` | Form to request password reset link |
| `ResetPassword.jsx` | Form to set a new password using reset token |
| `Dashboard.jsx` | Standard user dashboard, quick stats |
| `UserDashboard.jsx` | Refined dashboard view with active recharges |
| `UserProfile.jsx` | Edit name, view email/mobile |
| `BrowsePlans.jsx` | Operator selection and plan listing |
| `RechargePage.jsx` | Initiates recharge, opens modals |
| `MyHistory.jsx` | Paginated table of past recharges and payments |
| `NotificationsPage.jsx` | Paginated table of past notifications |
| `AdminSetup.jsx` | Special route to create the very first admin account |
| `pageUtils.js` | Helper functions (e.g., `roleIsAdmin`) |

### Admin Pages (`pages/admin/`)
| File | What It Does |
|---|---|
| `AdminOverview.jsx` | Admin dashboard showing total revenue and system stats |
| `AdminUsers.jsx` | Table to view all users, toggle their active status |
| `AdminOperators.jsx` | Create, edit, and soft-delete operators |
| `AdminPlans.jsx` | Create, edit, and toggle recharge plans |
| `AdminRecharges.jsx` | View all platform recharges |
| `AdminPayments.jsx` | View all platform payments |
| `AdminNotifications.jsx`| View all platform notifications |
| `AdminApiConsole.jsx` | Built-in UI to test endpoints with manual JSON payloads |

---

## Industry-Standard Deep Dive Documentation

This section turns the README into a single interview-ready master document. It explains the system the way a senior engineer would explain it in a design review, production-readiness review, or project evaluation.

### 1. Executive Summary

OmniCharge is a distributed recharge and payment platform built with a microservices architecture. It models a real-world business workflow where a customer signs in, selects a telecom recharge plan, creates a pending recharge, completes payment with OTP verification, and receives asynchronous notifications.

The system is intentionally split into independent services because the business capabilities are different:

- Identity and access management belong to the user domain.
- Operator and plan catalogue management belong to the operator domain.
- Recharge lifecycle belongs to the recharge domain.
- Payment and transaction integrity belong to the payment domain.
- Notification delivery belongs to the notification domain.

This separation makes the system easier to reason about in interviews. Instead of saying "the app does everything," you can explain which service owns which business rule, which database stores which records, and how services communicate.

### 2. System Capabilities

OmniCharge supports these core capabilities:

| Capability | Implemented By | Description |
|---|---|---|
| User registration | User Service | Creates a user account with validation and password hashing |
| First admin bootstrap | User Service | Creates the first admin when no admin exists |
| Admin registration | User Service | Lets existing admins create more admins |
| Email/password login | User Service | Authenticates credentials and returns JWT |
| Google login route | User Service | Supports Google login request flow |
| Mobile OTP login route | User Service | Sends and verifies mobile OTP |
| Profile management | User Service | Fetches and updates user profile |
| Password management | User Service | Forgot, reset, and update password flows |
| Operator catalogue | Operator Service | Stores telecom companies |
| Plan catalogue | Operator Service | Stores recharge plans with price, validity, benefits |
| Recharge initiation | Recharge Service | Creates pending recharge after plan validation |
| Recharge history | Recharge Service | Returns user recharge history with pagination/cache |
| Payment initiation | Payment Service | Creates pending payment and OTP |
| OTP verification | Payment Service | Completes payment after OTP match and expiry check |
| Revenue reports | Recharge and Payment Services | Returns total revenue and status counts |
| Notification sending | Notification Service | Stores and simulates notifications |
| Async event handling | RabbitMQ + Notification Service | Decouples notifications from main transactions |
| Frontend UI | React/Vite | Provides customer and admin interface |
| Service discovery | Eureka | Tracks running service instances |
| Central config | Config Server | Centralizes configuration |
| Tracing | Zipkin | Shows request paths across services |

### 3. Domain Model Overview

The system has five main business aggregates:

1. **User**
   - Represents a platform customer or admin.
   - Owns login credentials, role, account status, profile, and mobile number.

2. **Operator**
   - Represents a telecom provider such as Jio, Airtel, Vi, or BSNL.
   - Has active/inactive status.

3. **Recharge Plan**
   - Represents a purchasable plan.
   - Belongs to one operator.
   - Contains price, validity, plan name, data allowance, calls, SMS, plan type, subscription, and description.

4. **Recharge**
   - Represents the intent to recharge a mobile number.
   - Starts as `PENDING`.
   - Can become `SUCCESS`, `FAILED`, or `CANCELLED`.
   - Stores plan snapshot details so history remains meaningful even if a plan changes later.

5. **Payment**
   - Represents the financial transaction attempt.
   - Starts as `PENDING`.
   - Uses OTP verification to become `SUCCESS`.
   - Can fail if OTP expires or validation fails.

6. **Notification**
   - Represents a message sent to a user.
   - Can be SMS, email, or push style.
   - Stores read/unread state.

### 4. Business State Machines

#### User Account State

```text
REGISTER_REQUESTED
        |
        v
USER_CREATED
        |
        v
OTP_VERIFICATION_REQUIRED
        |
        +---- valid OTP ----> ENABLED / JWT ISSUED
        |
        +---- invalid OTP --> WAIT_FOR_RETRY
```

Admin status can later disable or re-enable the user:

```text
ENABLED --toggle-status--> DISABLED --toggle-status--> ENABLED
```

#### Recharge State

```text
PENDING
   |
   +-- payment success --> SUCCESS
   |
   +-- user cancel -----> CANCELLED
   |
   +-- payment failure --> FAILED
```

The recharge starts as `PENDING` because a recharge request is not the same as payment completion. This is important in real systems. A user can select a plan and create an order, but the order should not be activated until payment succeeds.

#### Payment State

```text
PENDING
   |
   +-- correct OTP before expiry --> SUCCESS
   |
   +-- expired OTP -------------> FAILED
   |
   +-- refund operation --------> REFUNDED
```

The payment service checks that a payment is still pending before OTP verification. This prevents replaying an OTP against an already completed transaction.

#### Notification State

```text
PENDING -> SENT -> READ
              |
              +-> FAILED
```

The current system simulates delivery and stores notification records. In production, the same interface can be connected to SMS, email, or push providers.

### 5. End-to-End Architecture Narrative

When the frontend calls the backend, it does not call `user-service`, `payment-service`, or other services directly. It calls the API Gateway. The gateway is responsible for routing the request to the correct downstream service based on path.

For example:

```text
POST /api/auth/login
        |
        v
API Gateway
        |
        v
User Service
```

For recharge initiation:

```text
POST /api/recharges/initiate
        |
        v
API Gateway
        |
        v
Recharge Service
        |
        v
Operator Service through Feign
        |
        v
PostgreSQL rechargedb save
        |
        v
RabbitMQ notification publish
```

For payment:

```text
POST /api/payments/initiate
        |
        v
API Gateway
        |
        v
Payment Service
        |
        v
PostgreSQL paymentdb save
        |
        v
RabbitMQ OTP event
        |
        v
Notification Service
```

### 6. API Gateway Deep Dive

The API Gateway is the system's edge service.

Responsibilities:

- Accept HTTP traffic from frontend, Swagger, Postman, or any REST client.
- Route `/api/auth/**` to `user-service`.
- Route `/api/operators/**` to `operator-service`.
- Route `/api/recharges/**` to `recharge-service`.
- Route `/api/payments/**` to `payment-service`.
- Route `/api/notifications/**` to `notification-service`.
- Integrate with service discovery so routes can resolve by service name.
- Provide one public backend port: `8080`.

Interview explanation:

> The gateway gives the platform a stable public API surface. Internally, services can move, restart, or scale, but clients still talk to the gateway. This is cleaner than exposing every service directly to the frontend.

Important files:

| File | Purpose |
|---|---|
| `api-gateway/src/main/java/.../ApiGatewayApplication.java` | Gateway Spring Boot entry point |
| `api-gateway/src/main/java/.../config/RateLimiterConfig.java` | Rate limiter configuration |
| `api-gateway/src/main/java/.../exception/GlobalErrorWebExceptionHandler.java` | Reactive gateway error response handling |
| `api-gateway/Dockerfile` | Container build for gateway |
| `api-gateway/pom.xml` | Maven dependencies |

### 7. Config Server Deep Dive

The Config Server is a central configuration source.

Why it matters:

- Microservices should not duplicate configuration everywhere.
- Environment-specific values can be centralized.
- Services can share common configuration patterns.
- It makes local/prod profiles easier to reason about.

Interview explanation:

> In a microservices system, configuration sprawl becomes a real problem. The config server acts as a central place where services can fetch application settings at startup, so configuration remains consistent and manageable.

Important files:

| File | Purpose |
|---|---|
| `config-server/src/main/java/.../ConfigServerApplication.java` | Config server entry point |
| `config-server/Dockerfile` | Container build |
| `config-server/pom.xml` | Maven dependencies |

### 8. Discovery Server Deep Dive

The discovery server runs Eureka.

Why Eureka exists:

- Containers may restart.
- Service instances may change.
- Hardcoded host/port dependencies make services brittle.
- Discovery allows services to look up each other by logical name.

Typical flow:

```text
Service starts
    |
    v
Registers with Eureka
    |
    v
Other services discover it
    |
    v
Feign/Gateway can route by service name
```

Important files:

| File | Purpose |
|---|---|
| `discovery-server/src/main/java/.../DiscoveryServerApplication.java` | Eureka server entry point |
| `discovery-server/Dockerfile` | Container build |
| `discovery-server/pom.xml` | Maven dependencies |

### 9. User Service Deep Dive

The user service owns identity.

Main packages:

| Package/File | Purpose |
|---|---|
| `controller/AuthController.java` | Defines registration, login, profile, password, OTP, and admin APIs |
| `service/UserService.java` | Main user business logic |
| `service/OtpService.java` | Mobile OTP generation and verification logic |
| `service/EmailOtpService.java` | Email OTP flow |
| `service/SmsService.java` | SMS abstraction |
| `service/TwilioSmsService.java` | Twilio SMS implementation |
| `service/ConsoleSmsService.java` | Console fallback/dev SMS implementation |
| `repository/UserRepository.java` | User database queries |
| `repository/OtpRecordRepository.java` | OTP persistence queries |
| `entity/User.java` | User JPA entity |
| `entity/OtpRecord.java` | OTP entity |
| `dto/AuthDtos.java` | Request/response DTOs |
| `dto/ApiResponse.java` | Common API wrapper |
| `security/JwtUtil.java` | JWT generation and parsing |
| `security/JwtAuthFilter.java` | JWT validation filter |
| `security/SecurityConfig.java` | Spring Security rules |
| `validation/AllowedEmailDomain.java` | Custom email-domain validation annotation |
| `validation/AllowedEmailDomainValidator.java` | Validator implementation |
| `exception/GlobalExceptionHandler.java` | Converts errors to API responses |
| `aspect/AuditAspect.java` | Cross-cutting audit logging |

#### User Service Endpoint Contracts

| Method | Endpoint | Request Body | Response Data | Notes |
|---|---|---|---|---|
| POST | `/api/auth/register` | `fullName`, `email`, `password`, `mobileNumber` | `AuthResponse` | Creates normal user |
| POST | `/api/auth/register-first-admin` | same as register | `AuthResponse` | Only for first admin bootstrap |
| POST | `/api/auth/register-admin` | same as register | `AuthResponse` | Requires admin JWT |
| POST | `/api/auth/login` | `email`, `password` | `AuthResponse` | Returns JWT |
| POST | `/api/auth/google-login` | `email`, `name` | `AuthResponse` | Google login route |
| POST | `/api/auth/oauth2/google-login` | `email`, `name` | `AuthResponse` | Alternate Google login route |
| POST | `/api/auth/verify-otp` | `email`, `otp` | `AuthResponse` | Verifies registration email OTP |
| POST | `/api/auth/resend-otp` | `email` or `mobileNumber` | string | Resends registration OTP |
| POST | `/api/auth/otp/send` | `mobileNumber` | string | Sends mobile OTP |
| POST | `/api/auth/otp/verify` | `mobileNumber`, `otp` | `AuthResponse` | OTP login |
| GET | `/api/auth/profile` | none | `UserProfileResponse` | Requires Authorization header |
| PUT | `/api/auth/update-profile` | `fullName`, `mobileNumber` | `UserProfileResponse` | Uses JWT email |
| POST | `/api/auth/forgot-password` | `email` | string | Generates reset token |
| POST | `/api/auth/reset-password` | `email`, `newPassword`, `confirmPassword` | string | Resets password |
| PUT | `/api/auth/update-password` | `currentPassword`, `newPassword` | string | Requires JWT |
| GET | `/api/auth/users` | none | paginated users | Admin operation |
| GET | `/api/auth/users/{id}` | none | user profile | Admin operation |
| DELETE | `/api/auth/users/{id}` | none | string | Admin operation |
| PUT | `/api/auth/users/{id}/toggle-status` | none | user profile | Admin operation |
| GET | `/api/auth/users/count` | none | number | Admin operation |
| GET | `/api/auth/users/search` | query `email` | paginated users | Admin operation |

#### User DTO Details

`RegisterRequest`:

- `fullName`: required.
- `email`: required, valid email format, validated by allowed-domain validator.
- `password`: required, minimum length 6.
- `mobileNumber`: required, exactly 10 digits.

`LoginRequest`:

- `email`: required, valid email format, allowed domain.
- `password`: required.

`AuthResponse`:

- `token`
- `tokenType`
- `userId`
- `email`
- `fullName`
- `role`
- `message`

`UserProfileResponse`:

- `id`
- `fullName`
- `email`
- `mobileNumber`
- `role`
- `enabled`
- `createdAt`

Interview explanation:

> The user service is the identity boundary. It owns credentials, roles, JWT generation, profile state, and admin user operations. Other services should trust the JWT rather than storing or checking passwords themselves.

### 10. Operator Service Deep Dive

The operator service owns catalogue data.

Main packages:

| Package/File | Purpose |
|---|---|
| `controller/OperatorController.java` | Operator and plan REST APIs |
| `service/OperatorService.java` | Business logic for operators and plans |
| `repository/OperatorRepository.java` | Operator database queries |
| `repository/RechargePlanRepository.java` | Plan database queries |
| `entity/Operator.java` | Operator JPA entity |
| `entity/RechargePlan.java` | Plan JPA entity |
| `dto/OperatorDtos.java` | Request/response DTOs |
| `config/CacheConfig.java` | Redis/cache configuration |
| `config/DataSeeder.java` | Seed data support |
| `config/SecurityConfig.java` | Security rules |
| `security/JwtUtil.java` | JWT parsing |
| `security/JwtAuthFilter.java` | JWT filter |
| `exception/GlobalExceptionHandler.java` | Error handling |
| `aspect/AuditAspect.java` | Audit logging |

#### Operator Service Endpoint Contracts

| Method | Endpoint | Request Body | Response Data | Notes |
|---|---|---|---|---|
| GET | `/api/operators` | none | paginated operators | Public active operators |
| GET | `/api/operators/{id}` | none | operator | Public |
| GET | `/api/operators/{id}/plans` | none | paginated plans | Public |
| GET | `/api/operators/plans/{planId}` | none | plan | Used by recharge service |
| GET | `/api/operators/plans` | none | paginated plans | Public all plans |
| POST | `/api/operators/add` | `name`, `code` | operator | Admin |
| POST | `/api/operators/{id}/plans/add` | plan fields | plan | Admin |
| PUT | `/api/operators/{id}/update` | `name`, `code` | operator | Admin |
| PUT | `/api/operators/plans/{planId}/update` | plan fields | plan | Admin |
| PUT | `/api/operators/{id}/activate` | none | operator | Admin |
| DELETE | `/api/operators/{id}/deactivate` | none | string | Admin soft delete |
| DELETE | `/api/operators/{id}/delete` | none | string | Admin hard delete |
| DELETE | `/api/operators/plans/{planId}/delete` | none | string | Admin |
| GET | `/api/operators/admin/all` | none | paginated operators | Admin includes inactive |
| GET | `/api/operators/admin/search` | query `name` | paginated operators | Admin includes inactive |
| GET | `/api/operators/search` | query `name` | paginated operators | Public search |
| GET | `/api/operators/count` | none | number | Active operator count |

#### Operator DTO Details

`OperatorRequest`:

- `name`: required.
- `code`: required.

`PlanRequest`:

- `planName`: required.
- `price`: required, minimum 1.
- `validityDays`: required, minimum 1.
- `catalogId`: optional.
- `dataAllowance`: optional.
- `calls`: optional.
- `sms`: optional.
- `planType`: optional.
- `subscription`: optional.
- `description`: optional.

`PlanResponse` includes operator identity and all plan display data.

Interview explanation:

> The operator service is the product catalogue. Recharge service does not duplicate plan logic; it calls operator service to validate a plan and then stores a snapshot of the selected plan in the recharge record.

### 11. Recharge Service Deep Dive

The recharge service owns order/recharge lifecycle.

Main packages:

| Package/File | Purpose |
|---|---|
| `controller/RechargeController.java` | Recharge REST APIs |
| `service/RechargeService.java` | Recharge business logic |
| `repository/RechargeRepository.java` | Recharge database queries |
| `entity/Recharge.java` | Recharge JPA entity |
| `dto/RechargeDtos.java` | Recharge DTOs and client DTOs |
| `client/OperatorClient.java` | Feign client to operator service |
| `client/PaymentClient.java` | Feign client to payment service |
| `client/NotificationClient.java` | Feign client to notification service |
| `messaging/NotificationEvent.java` | RabbitMQ notification event payload |
| `config/RabbitMQConfig.java` | RabbitMQ exchange/routing config |
| `config/CacheConfig.java` | Redis cache config |
| `scheduler/RechargeScheduler.java` | Scheduled recharge task support |
| `security/JwtUtil.java` | JWT parsing |
| `security/JwtAuthFilter.java` | JWT validation filter |
| `security/SecurityConfig.java` | Endpoint security |
| `exception/GlobalExceptionHandler.java` | Error handling |
| `aspect/AuditAspect.java` | Audit logging |

#### Recharge Service Endpoint Contracts

| Method | Endpoint | Request Body | Response Data | Notes |
|---|---|---|---|---|
| POST | `/api/recharges/initiate` | `userId`, `mobileNumber`, `planId`, `paymentMethod` | recharge | Creates pending recharge |
| GET | `/api/recharges/{id}` | none | recharge | Fetch single recharge |
| GET | `/api/recharges/user/{userId}` | none | paginated recharges | Cached history |
| GET | `/api/recharges/mobile/{mobile}` | none | paginated recharges | Lookup by mobile |
| PUT | `/api/recharges/{id}/cancel` | none | recharge | Only pending recharges |
| PUT | `/api/recharges/{id}/status` | query `status` | recharge | Internal/admin style status update |
| GET | `/api/recharges/status/{status}` | none | paginated recharges | Status filter |
| GET | `/api/recharges/operator/{operatorName}` | none | paginated recharges | Operator filter |
| GET | `/api/recharges/recent` | none | list | Top 10 recent |
| GET | `/api/recharges` | none | paginated recharges | Admin all records |
| DELETE | `/api/recharges/{id}` | none | string | Admin delete |
| GET | `/api/recharges/count` | none | number | Total recharge count |
| GET | `/api/recharges/revenue` | none | revenue response | Revenue dashboard |

#### Recharge Initiation Algorithm

```text
1. Receive RechargeRequest.
2. Validate userId, mobile number, planId, and payment method.
3. Call operator-service through OperatorClient.
4. If plan does not exist, throw a business error.
5. Copy plan details into a new Recharge entity.
6. Set status to PENDING.
7. Save recharge in rechargedb.
8. Publish notification event to RabbitMQ.
9. Return RechargeResponse.
```

Why copy plan details?

If a plan changes later, the user's old recharge history should still show the exact plan purchased at that time. This is a common audit/history design.

#### Redis Cache Usage

Recharge history uses a cache key based on:

```text
userId + page + size + sortBy + dir
```

When recharge data changes, cache entries are evicted so later reads can load fresh data.

#### Circuit Breaker

`initiateRecharge` calls operator service. If operator service is down, the circuit breaker fallback throws a controlled message:

```text
Operator Service is currently unavailable. Please try again in a few minutes.
```

Interview explanation:

> Recharge service is the business-order service. It does not process money directly. It creates a pending recharge, validates plan data through operator service, and waits for payment service to complete payment before the recharge can become successful.

### 12. Payment Service Deep Dive

The payment service owns payment lifecycle and OTP verification.

Main packages:

| Package/File | Purpose |
|---|---|
| `controller/PaymentController.java` | Payment REST APIs |
| `service/PaymentService.java` | Payment initiation, OTP, verification, revenue |
| `repository/PaymentRepository.java` | Payment database queries |
| `entity/Payment.java` | Payment JPA entity |
| `dto/PaymentDtos.java` | Payment request/response DTOs |
| `messaging/NotificationEvent.java` | Notification event sent to RabbitMQ |
| `config/RabbitMQConfig.java` | RabbitMQ config |
| `security/JwtUtil.java` | JWT parsing |
| `security/JwtAuthFilter.java` | JWT validation filter |
| `security/SecurityConfig.java` | Endpoint security |
| `exception/GlobalExceptionHandler.java` | Error handling |
| `aspect/AuditAspect.java` | Audit logging |

#### Payment Service Endpoint Contracts

| Method | Endpoint | Request Body | Response Data | Notes |
|---|---|---|---|---|
| POST | `/api/payments/initiate` | `userId`, `rechargeId`, `amount`, `mobileNumber`, `paymentMethod`, optional `email`, optional `paymentDetails` | OTP response | Creates pending payment |
| POST | `/api/payments/verify-otp` | `paymentId`, `otp` | payment response | Completes payment |
| GET | `/api/payments/{id}` | none | payment | Fetch by ID |
| GET | `/api/payments/user/{userId}` | none | paginated payments | User history |
| GET | `/api/payments/transaction/{txnId}` | none | payment | Transaction lookup |
| GET | `/api/payments/recharge/{rechargeId}` | none | payment | Payment for recharge |
| GET | `/api/payments/status/{status}` | none | paginated payments | Filter by status |
| GET | `/api/payments/method/{method}` | none | paginated payments | Filter by method |
| GET | `/api/payments` | none | paginated payments | Admin all records |
| DELETE | `/api/payments/{id}` | none | string | Admin delete |
| GET | `/api/payments/count` | none | number | Total count |
| GET | `/api/payments/revenue` | none | revenue response | Revenue dashboard |

#### Payment Initiation Algorithm

```text
1. Receive PaymentRequest.
2. Check if payment already exists for rechargeId.
3. Create Payment entity.
4. Copy userId, rechargeId, amount, mobileNumber, email, paymentDetails.
5. Generate transactionId as TXN + 12 random uppercase characters.
6. Validate payment method enum.
7. Generate 6-digit OTP using SecureRandom.
8. Set OTP expiry to current time + 5 minutes.
9. Set payment status to PENDING.
10. Save payment in paymentdb.
11. Send OTP notification event through RabbitMQ.
12. Return paymentId, transactionId, message, and masked destination.
```

#### OTP Verification Algorithm

```text
1. Load payment by paymentId.
2. If payment does not exist, throw error.
3. If payment is not PENDING, reject verification.
4. If OTP is expired:
      a. set status to FAILED
      b. save payment
      c. throw expiry error
5. If OTP does not match, throw invalid OTP error.
6. If OTP matches:
      a. set status to SUCCESS
      b. clear OTP
      c. clear OTP expiry
      d. save payment
7. Publish success notification event.
8. Return PaymentResponse.
```

#### Security Detail: SecureRandom

The payment service uses `SecureRandom`, not regular `Random`, for OTP generation:

```text
100000 + secureRandom.nextInt(900000)
```

This creates a six-digit number between `100000` and `999999`.

Interview explanation:

> Payment is deliberately two-step. Initiation creates a pending record and OTP. Verification completes the transaction only if the OTP matches and has not expired. This prevents accidental completion and demonstrates secure transaction confirmation.

### 13. Notification Service Deep Dive

The notification service owns notification persistence and delivery simulation.

Main packages:

| Package/File | Purpose |
|---|---|
| `controller/NotificationController.java` | Notification REST APIs |
| `service/NotificationService.java` | Notification business logic |
| `service/EmailService.java` | Email sending support |
| `repository/NotificationRepository.java` | Notification database queries |
| `entity/Notification.java` | Notification JPA entity |
| `dto/NotificationDtos.java` | Notification DTOs |
| `messaging/NotificationListener.java` | RabbitMQ consumer |
| `messaging/NotificationEvent.java` | RabbitMQ event payload |
| `config/RabbitMQConfig.java` | RabbitMQ config |
| `security/JwtUtil.java` | JWT parsing |
| `security/JwtAuthFilter.java` | JWT validation filter |
| `security/SecurityConfig.java` | Endpoint security |
| `exception/GlobalExceptionHandler.java` | Error handling |
| `aspect/AuditAspect.java` | Audit logging |

#### Notification Endpoint Contracts

| Method | Endpoint | Request Body | Response Data | Notes |
|---|---|---|---|---|
| POST | `/api/notifications/send` | `userId`, `mobileNumber`, `message`, `type` | notification | Manual/internal send |
| GET | `/api/notifications/{id}` | none | notification | Fetch by ID |
| GET | `/api/notifications/user/{userId}` | none | list | User notification history |
| GET | `/api/notifications/mobile/{mobile}` | none | list | Lookup by mobile |
| GET | `/api/notifications/type/{type}` | none | list | Filter by SMS/EMAIL/PUSH |
| GET | `/api/notifications/unread/user/{userId}` | none | list | Unread notifications |
| GET | `/api/notifications/unread/count/{userId}` | none | number | Unread count |
| PUT | `/api/notifications/{id}/mark-read` | none | notification | Marks notification as read |
| DELETE | `/api/notifications/{id}` | none | string | Delete one notification |
| DELETE | `/api/notifications/user/{userId}/clear` | none | string | Clear user notifications |
| GET | `/api/notifications` | none | list | Admin all records |
| GET | `/api/notifications/count` | none | number | Total count |

Interview explanation:

> Notification service is asynchronous by design. Payment and recharge services publish events and continue. Notification service consumes events, logs messages, saves notification records, and can later be upgraded to real SMS/email providers without changing payment logic.

### 14. Frontend Deep Dive

The frontend is a React/Vite application.

Important folders:

| Path | Purpose |
|---|---|
| `frontend/src/services/api.js` | Shared Axios API setup |
| `frontend/src/services/authService.js` | Auth API calls |
| `frontend/src/services/operatorService.js` | Operator and plan API calls |
| `frontend/src/services/rechargeService.js` | Recharge API calls |
| `frontend/src/services/paymentService.js` | Payment API calls |
| `frontend/src/services/notificationService.js` | Notification API calls |
| `frontend/src/redux/store.js` | Redux store |
| `frontend/src/redux/slices/authSlice.js` | Auth state |
| `frontend/src/redux/slices/operatorSlice.js` | Operator state |
| `frontend/src/redux/slices/rechargeSlice.js` | Recharge state |
| `frontend/src/redux/slices/paymentSlice.js` | Payment state |
| `frontend/src/redux/slices/notificationSlice.js` | Notification state |
| `frontend/src/components/common/ProtectedRoute.jsx` | User route protection |
| `frontend/src/components/common/AdminRoute.jsx` | Admin route protection |
| `frontend/src/pages/LandingPage.jsx` | Public landing page |
| `frontend/src/pages/Login.jsx` | Login page |
| `frontend/src/pages/Register.jsx` | Registration page |
| `frontend/src/pages/BrowsePlans.jsx` | Plan browsing |
| `frontend/src/pages/RechargePage.jsx` | Recharge flow |
| `frontend/src/pages/MyHistory.jsx` | User history |
| `frontend/src/pages/UserProfile.jsx` | Profile page |
| `frontend/src/pages/NotificationsPage.jsx` | Notifications |
| `frontend/src/pages/admin/AdminOverview.jsx` | Admin overview |
| `frontend/src/pages/admin/AdminUsers.jsx` | Admin user management |
| `frontend/src/pages/admin/AdminOperators.jsx` | Admin operator management |
| `frontend/src/pages/admin/AdminPlans.jsx` | Admin plan management |
| `frontend/src/pages/admin/AdminPayments.jsx` | Admin payment view |
| `frontend/src/pages/admin/AdminRecharges.jsx` | Admin recharge view |
| `frontend/src/pages/admin/AdminNotifications.jsx` | Admin notification view |
| `frontend/src/pages/admin/AdminApiConsole.jsx` | API console |

Frontend request pattern:

```text
React page
   |
   v
Redux action / service function
   |
   v
Axios instance
   |
   v
API Gateway at http://localhost:8080
   |
   v
Backend microservice
```

JWT pattern:

```text
Login succeeds
   |
   v
Frontend stores token
   |
   v
Axios attaches Authorization header
   |
   v
Protected backend endpoints validate token
```

### 15. Data Ownership Matrix

| Data | Owner Service | Database | Other Services Access Through |
|---|---|---|---|
| User credentials | User Service | `userdb` | JWT/API only |
| User role | User Service | `userdb` | JWT claims/API only |
| Operator | Operator Service | `operatordb` | Operator APIs |
| Recharge plan | Operator Service | `operatordb` | Operator APIs/Feign |
| Recharge record | Recharge Service | `rechargedb` | Recharge APIs |
| Payment record | Payment Service | `paymentdb` | Payment APIs |
| OTP | Payment Service/User Service | `paymentdb`/`userdb` | Never directly exposed except dev message/log flow |
| Notification | Notification Service | `notificationdb` | Notification APIs |

Rule for interview:

> No service should directly read another service's database. It should use an API call or event.

### 16. Request and Response Wrapper Standard

Most services use a wrapper shape:

```json
{
  "success": true,
  "message": "Fetched",
  "data": {}
}
```

Benefits:

- Consistent frontend handling.
- Easy error display.
- Clear distinction between transport status and business status.
- Allows messages such as "No notifications found" while still returning a valid response.

### 17. Pagination Standard

Several list endpoints support:

- `page`
- `size`
- `sortBy`
- `dir`

Example:

```http
GET /api/payments/user/2?page=0&size=10&sortBy=createdAt&dir=desc
```

Pagination response contains:

- `content`
- `page`
- `size`
- `totalElements`
- `totalPages`
- `last`

Why pagination matters:

> In production, user history or admin reports can contain thousands of records. Pagination prevents huge responses, reduces memory usage, and keeps frontend tables responsive.

### 18. Security Architecture

Security layers:

1. Password hashing with BCrypt.
2. JWT issued after successful login.
3. JWT sent in `Authorization: Bearer <token>`.
4. JWT filter extracts and validates token.
5. Spring Security applies endpoint authorization.
6. Admin endpoints require `ROLE_ADMIN`.
7. User endpoints require authenticated JWT.

JWT contains identity and role. Services validate the token instead of calling the user database for every request.

#### Password Handling

Passwords should never be stored as plain text. The user service hashes passwords before saving them. During login, the submitted password is compared against the hash.

Interview explanation:

> BCrypt is intentionally slow and salted. That makes brute-force attacks against leaked password hashes harder.

#### Role-Based Authorization

Roles:

- `ROLE_USER`
- `ROLE_ADMIN`

Examples:

- Public endpoints: login, register, list active operators.
- User endpoints: profile, recharge, payment, notifications.
- Admin endpoints: user list, operator writes, all payment/recharge records, delete operations.

### 19. Validation Strategy

Validation is applied at DTO boundaries.

Examples:

- Mobile number must be exactly 10 digits.
- Email must use valid email format.
- Password must be at least 6 characters.
- Plan price must be at least 1.
- Plan validity must be at least 1 day.
- Payment method must match enum values.
- OTP must be supplied.

Why validation belongs at the edge:

> Controllers should reject invalid request shapes before business logic tries to process them. This keeps service methods cleaner and prevents bad data from entering the domain.

### 20. Error Handling Strategy

Each service includes a global exception handler. Its job is to convert Java exceptions into predictable HTTP responses.

Common error types:

- Validation errors.
- Invalid enum values.
- Missing records.
- Duplicate records.
- Unauthorized/forbidden access.
- Database lock/deadlock errors.
- Generic runtime errors.

Interview explanation:

> Global exception handling keeps controllers clean. Instead of every endpoint writing repetitive try/catch blocks, exceptions bubble up and are translated in one place.

### 21. Observability Strategy

Observability means understanding what the system is doing.

OmniCharge uses:

- Application logs from each service.
- Docker logs.
- Eureka dashboard for service registration.
- RabbitMQ UI for queue/exchange state.
- Zipkin for distributed tracing.
- Static code quality checks.
- JaCoCo reports for test coverage.

Useful commands:

```powershell
docker logs -f omnicharge-api-gateway
docker logs -f omnicharge-user-service
docker logs -f omnicharge-operator-service
docker logs -f omnicharge-recharge-service
docker logs -f omnicharge-payment-service
docker logs -f omnicharge-notification-service
```

### 22. RabbitMQ Event Design

RabbitMQ is used for notification events.

Event producers:

- Recharge Service publishes recharge initiation notification.
- Payment Service publishes OTP notification.
- Payment Service publishes payment success notification.

Event consumer:

- Notification Service listens, saves, and displays notification data.

Generic event fields:

- `userId`
- `mobileNumber`
- `message`
- `type`
- optional `email`
- optional `subject`

Why event design matters:

> Events should carry enough information for the consumer to do its job without making unnecessary synchronous calls back to the producer.

### 23. Redis Cache Design

Redis is used where repeated reads are likely.

Example:

```text
GET /api/recharges/user/2?page=0&size=10&sortBy=rechargeDate&dir=desc
```

First call:

```text
Cache MISS -> PostgreSQL query -> response stored in Redis
```

Second call:

```text
Cache HIT -> response returned faster
```

Cache eviction:

```text
Recharge created/updated/deleted -> evict rechargeHistory cache
```

Interview explanation:

> Caching improves speed, but invalidation is the hard part. OmniCharge evicts history cache when recharge data changes so stale results are not returned.

### 24. Docker Compose Architecture

`docker-compose.yml` starts:

- PostgreSQL
- RabbitMQ
- Redis
- Zipkin
- Config Server
- Discovery Server
- API Gateway
- User Service
- Operator Service
- Recharge Service
- Payment Service
- Notification Service
- Frontend

Startup order matters:

```text
Infrastructure starts first
        |
        v
Config Server starts
        |
        v
Discovery Server starts
        |
        v
Gateway and business services start
        |
        v
Frontend starts
```

Health checks help Docker know when infrastructure services are ready.

### 25. Production Readiness Review

This project already demonstrates many production patterns:

- Microservice boundaries.
- API Gateway.
- Service discovery.
- Centralized configuration.
- Database per service.
- Asynchronous messaging.
- Caching.
- JWT security.
- Role-based authorization.
- Global exception handling.
- Dockerized deployment.
- Unit testing strategy.
- Static analysis guidance.
- CI/CD guidance.

Possible production improvements:

- Use secrets manager instead of `.env` for sensitive values.
- Use HTTPS everywhere.
- Add refresh tokens.
- Add centralized log aggregation.
- Add metrics dashboards with Prometheus/Grafana.
- Add distributed transaction strategy such as Saga.
- Add idempotency keys for payment initiation.
- Add retry and dead-letter queues for RabbitMQ.
- Add database migrations with Flyway or Liquibase.
- Add API contract tests.
- Add integration tests with Testcontainers.
- Add Kubernetes manifests or Helm charts.
- Add real SMS/email provider integration.
- Add audit tables for admin actions.

### 26. Reliability and Failure Scenarios

#### Scenario: Operator Service Down During Recharge

Expected behavior:

- Recharge service calls operator service through Feign.
- Circuit breaker detects repeated failures.
- Fallback returns controlled failure.
- No invalid recharge is created.

Why:

> A recharge cannot be created safely without validating the plan.

#### Scenario: RabbitMQ Down During Payment OTP Publish

Expected behavior:

- Payment service still creates pending payment.
- Notification publish failure is logged as warning.
- Main transaction initiation does not crash.

Tradeoff:

> The payment exists but user may not receive OTP. In production, this should be handled with retry/dead-letter logic.

#### Scenario: OTP Expired

Expected behavior:

- Payment service marks payment as `FAILED`.
- User receives error asking to initiate a new payment.

Why:

> Expired OTPs must not complete financial operations.

#### Scenario: Duplicate Payment for Same Recharge

Expected behavior:

- Payment service checks for existing payment by rechargeId.
- Duplicate attempt is rejected.

Why:

> Prevents double-charging or inconsistent transaction history.

#### Scenario: User Account Disabled

Expected behavior:

- Login or protected usage should fail.
- Admin can toggle status back.

Why:

> Admins need account control for fraud, abuse, or administrative reasons.

### 27. Use Cases

#### Use Case 1: New User Registration

Actor: Guest user.

Preconditions:

- User is not already registered.
- Email and mobile number are valid.

Main flow:

1. User submits registration form.
2. User service validates request.
3. Password is hashed.
4. User record is created.
5. OTP verification flow can confirm identity.
6. JWT is issued after successful verification/login.

Postconditions:

- User exists in `userdb`.
- User can log in or proceed with verification.

Failure cases:

- Duplicate email.
- Invalid mobile number.
- Invalid email domain.
- Weak password.

#### Use Case 2: First Admin Creation

Actor: Project owner/evaluator.

Preconditions:

- No admin exists.

Main flow:

1. Call `/api/auth/register-first-admin`.
2. User service checks admin existence.
3. Admin user is created with `ROLE_ADMIN`.
4. JWT is returned.

Postconditions:

- System has an admin who can manage users, operators, and plans.

Failure cases:

- Admin already exists.
- Invalid request data.

#### Use Case 3: Admin Adds Operator

Actor: Admin.

Preconditions:

- Admin is logged in.
- Admin has JWT token.

Main flow:

1. Admin calls `/api/operators/add`.
2. Operator service validates name/code.
3. Operator record is saved active.
4. Response returns operator details.

Postconditions:

- New operator is available for plan creation.

Failure cases:

- Missing token.
- Non-admin token.
- Duplicate operator.

#### Use Case 4: Admin Adds Recharge Plan

Actor: Admin.

Preconditions:

- Operator exists.
- Admin is authenticated.

Main flow:

1. Admin calls `/api/operators/{id}/plans/add`.
2. Operator service validates plan price and validity.
3. Plan is saved under the selected operator.
4. Plan appears in browse plans.

Postconditions:

- Users can select the new plan.

Failure cases:

- Operator not found.
- Invalid price.
- Invalid validity.

#### Use Case 5: User Initiates Recharge

Actor: Authenticated user.

Preconditions:

- User has JWT.
- Plan exists and is active.

Main flow:

1. User selects plan and enters mobile number.
2. Frontend calls `/api/recharges/initiate`.
3. Recharge service validates plan through operator service.
4. Recharge is saved as `PENDING`.
5. Notification event is published.

Postconditions:

- Recharge record exists in `rechargedb`.
- User must complete payment.

Failure cases:

- Invalid plan.
- Operator service unavailable.
- Invalid mobile number.

#### Use Case 6: User Completes Payment

Actor: Authenticated user.

Preconditions:

- Recharge exists.
- Payment was initiated.
- OTP is still valid.

Main flow:

1. User calls `/api/payments/initiate`.
2. Payment service creates pending payment and OTP.
3. Notification service sends/prints OTP.
4. User submits OTP to `/api/payments/verify-otp`.
5. Payment service marks payment as `SUCCESS`.
6. Success notification is published.

Postconditions:

- Payment status is `SUCCESS`.
- Payment history shows transaction.

Failure cases:

- Invalid OTP.
- Expired OTP.
- Duplicate payment.
- Invalid payment method.

#### Use Case 7: User Views History

Actor: Authenticated user.

Preconditions:

- User has recharge/payment records.

Main flow:

1. User opens history page.
2. Frontend calls recharge history endpoint.
3. Frontend calls payment history endpoint.
4. Results are displayed with pagination/filtering.

Postconditions:

- User sees transaction history.

#### Use Case 8: Admin Views Revenue

Actor: Admin.

Preconditions:

- Admin logged in.
- Payment/recharge data exists.

Main flow:

1. Admin calls payment revenue endpoint.
2. Admin calls recharge revenue endpoint.
3. Backend returns total revenue and status counts.

Postconditions:

- Admin dashboard displays platform-level metrics.

### 28. Sequence Diagrams

#### Login Sequence

```text
User
 |
 | POST /api/auth/login
 v
API Gateway
 |
 v
User Service Controller
 |
 v
User Service
 |
 v
User Repository
 |
 | findByEmail
 v
PostgreSQL userdb
 |
 | user record
 v
User Service
 |
 | verify password, check enabled, generate JWT
 v
User Service Controller
 |
 v
API Gateway
 |
 v
User receives AuthResponse
```

#### Recharge Initiation Sequence

```text
Frontend
 |
 | POST /api/recharges/initiate
 v
API Gateway
 |
 v
Recharge Controller
 |
 v
Recharge Service
 |
 | Feign GET /api/operators/plans/{planId}
 v
Operator Service
 |
 v
Operator Database
 |
 | plan details
 v
Recharge Service
 |
 | save PENDING recharge
 v
Recharge Database
 |
 | publish notification
 v
RabbitMQ
 |
 v
Notification Service
```

#### Payment OTP Sequence

```text
Frontend
 |
 | POST /api/payments/initiate
 v
API Gateway
 |
 v
Payment Controller
 |
 v
Payment Service
 |
 | create TXN id and OTP
 v
Payment Database
 |
 | publish OTP event
 v
RabbitMQ
 |
 v
Notification Service
 |
 | print/send OTP
 v
User
```

#### Payment Verification Sequence

```text
User
 |
 | POST /api/payments/verify-otp
 v
API Gateway
 |
 v
Payment Service
 |
 | load payment
 v
Payment Database
 |
 | check status, expiry, OTP
 v
Payment Service
 |
 | save SUCCESS and clear OTP
 v
Payment Database
 |
 | publish success event
 v
RabbitMQ
 |
 v
Notification Service
```

### 29. API Testing Playbook

When testing manually, always follow this order:

1. Register first admin.
2. Copy `ADMIN_TOKEN`.
3. Register normal user.
4. Copy `USER_TOKEN`.
5. Admin adds operator.
6. Admin adds plan.
7. User browses plans.
8. User initiates recharge.
9. User initiates payment.
10. Read OTP from logs or email depending on environment.
11. Verify OTP.
12. Check payment history.
13. Check recharge history.
14. Check notifications.
15. Check database records.

Common mistake:

> Trying to verify payment before initiating payment. The OTP only exists after `/api/payments/initiate`.

Common mistake:

> Using service ports directly and forgetting the gateway. For production-like testing, use `8080`.

Common mistake:

> Not waiting for Eureka registration. Services may need a few minutes after Docker starts.

### 30. Sample Request/Response Library

#### Register User Request

```json
{
  "fullName": "Rahul Kumar",
  "email": "rahul@gmail.com",
  "password": "user123",
  "mobileNumber": "9876543210"
}
```

#### Auth Response Shape

```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "token": "jwt-token-here",
    "tokenType": "Bearer",
    "userId": 2,
    "email": "rahul@gmail.com",
    "fullName": "Rahul Kumar",
    "role": "ROLE_USER",
    "message": "Registered successfully"
  }
}
```

#### Add Operator Request

```json
{
  "name": "Jio",
  "code": "JIO"
}
```

#### Add Plan Request

```json
{
  "planName": "Jio Unlimited 84",
  "price": 299,
  "validityDays": 84,
  "catalogId": 1001,
  "dataAllowance": "2GB/day",
  "calls": "Unlimited",
  "sms": "100/day",
  "planType": "Prepaid",
  "subscription": "Jio apps",
  "description": "Unlimited calls + 2GB/day"
}
```

#### Recharge Request

```json
{
  "userId": 2,
  "mobileNumber": "9876543210",
  "planId": 1,
  "paymentMethod": "UPI"
}
```

#### Recharge Response Shape

```json
{
  "success": true,
  "message": "Recharge initiated. Complete payment to activate.",
  "data": {
    "id": 1,
    "userId": 2,
    "mobileNumber": "9876543210",
    "operatorName": "Jio",
    "planName": "Jio Unlimited 84",
    "amount": 299,
    "validityDays": 84,
    "paymentMethod": "UPI",
    "status": "PENDING",
    "rechargeDate": "2026-05-04T10:15:30"
  }
}
```

#### Payment Initiate Request

```json
{
  "userId": 2,
  "rechargeId": 1,
  "amount": 299,
  "mobileNumber": "9876543210",
  "paymentMethod": "UPI",
  "email": "rahul@gmail.com",
  "paymentDetails": "rahul@upi"
}
```

#### Payment OTP Response Shape

```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "paymentId": 1,
    "transactionId": "TXN4A8B2C1D3E5F",
    "message": "OTP sent to the email registered with mobile number +91 98765 43210. Valid for 5 minutes.",
    "otpSentTo": "ra***@gmail.com"
  }
}
```

#### Verify OTP Request

```json
{
  "paymentId": 1,
  "otp": "483921"
}
```

#### Payment Success Response Shape

```json
{
  "success": true,
  "message": "Payment completed successfully",
  "data": {
    "id": 1,
    "transactionId": "TXN4A8B2C1D3E5F",
    "userId": 2,
    "rechargeId": 1,
    "amount": 299,
    "mobileNumber": "9876543210",
    "status": "SUCCESS",
    "paymentMethod": "UPI",
    "paymentDetails": "rahul@upi",
    "createdAt": "2026-05-04T10:16:00",
    "updatedAt": "2026-05-04T10:17:00"
  }
}
```

### 31. Database Query Playbook

List databases:

```powershell
docker exec -it omnicharge-postgres psql -U postgres -c "\l"
```

Check users:

```powershell
docker exec -it omnicharge-postgres psql -U postgres -d userdb -c "SELECT id, email, full_name, mobile_number, role, enabled FROM users;"
```

Check operators:

```powershell
docker exec -it omnicharge-postgres psql -U postgres -d operatordb -c "SELECT id, name, code, active FROM operators;"
```

Check plans:

```powershell
docker exec -it omnicharge-postgres psql -U postgres -d operatordb -c "SELECT id, operator_id, plan_name, price, validity_days FROM recharge_plans;"
```

Check recharges:

```powershell
docker exec -it omnicharge-postgres psql -U postgres -d rechargedb -c "SELECT id, user_id, mobile_number, operator_name, plan_name, amount, status FROM recharges;"
```

Check payments:

```powershell
docker exec -it omnicharge-postgres psql -U postgres -d paymentdb -c "SELECT id, transaction_id, recharge_id, amount, status, payment_method FROM payments;"
```

Check notifications:

```powershell
docker exec -it omnicharge-postgres psql -U postgres -d notificationdb -c "SELECT id, user_id, mobile_number, type, status, read_status FROM notifications;"
```

### 32. Testing Strategy in Industry Terms

Testing layers:

| Layer | What It Tests | Tooling | Current/Recommended |
|---|---|---|---|
| Unit tests | Service methods in isolation | JUnit 5, Mockito | Current strategy |
| Controller tests | Request validation and HTTP mapping | Spring MVC test | Recommended expansion |
| Integration tests | Service with database/message broker | Testcontainers | Recommended expansion |
| Contract tests | API compatibility between services | Spring Cloud Contract/Pact | Recommended expansion |
| End-to-end tests | Full user journey | Playwright/Cypress/Postman collections | Recommended expansion |

| Coverage | Test coverage | JaCoCo | Available in target outputs |

Unit tests should focus on:

- Business rules.
- Validation outcomes.
- Repository calls.
- Event publishing behavior.
- Error paths.
- Edge cases.

Integration tests should focus on:

- Real database schema compatibility.
- RabbitMQ event publishing/consuming.
- Redis cache behavior.
- Security filter behavior.

End-to-end tests should focus on:

- Admin setup.
- User registration/login.
- Plan creation.
- Recharge initiation.
- Payment OTP flow.
- History and notification visibility.

### 33. CI/CD Strategy in Industry Terms

A production-grade CI/CD pipeline should include:

1. Source checkout.
2. Dependency restore.
3. Compile all services.
4. Run unit tests.
5. Generate JaCoCo coverage.
6. Ensure code quality passes locally.
7. Build Docker images.
8. Scan images for vulnerabilities.
9. Push images to registry.
10. Deploy to environment.
11. Run smoke tests.
12. Notify team of result.

Recommended quality gates:

- Build must compile.
- Unit tests must pass.
- No critical vulnerabilities.
- No blocker code quality issues.
- Minimum coverage threshold for service layer.
- Docker images must build successfully.
- Smoke test must pass gateway health and one public endpoint.

### 34. Smoke Test Checklist

After deployment:

```powershell
docker ps
```

Expected containers:

- `omnicharge-postgres`
- `omnicharge-rabbitmq`
- `omnicharge-redis`
- `omnicharge-zipkin`
- `omnicharge-config-server`
- `omnicharge-discovery-server`
- `omnicharge-api-gateway`
- `omnicharge-user-service`
- `omnicharge-operator-service`
- `omnicharge-recharge-service`
- `omnicharge-payment-service`
- `omnicharge-notification-service`
- `omnicharge-frontend`

Check gateway:

```powershell
Invoke-WebRequest http://localhost:8080/swagger-ui.html
```

Check frontend:

```powershell
Invoke-WebRequest http://localhost:5173
```

Check Eureka:

```powershell
Invoke-WebRequest http://localhost:8761
```

Check RabbitMQ:

```powershell
Invoke-WebRequest http://localhost:15672
```

### 35. Interview Questions and Strong Answers

#### Q1. What is OmniCharge?

OmniCharge is a Spring Boot microservices platform for mobile recharge and utility payment workflows. It includes user authentication, operator and plan management, recharge initiation, OTP-based payment verification, asynchronous notifications, Redis caching, service discovery, centralized configuration, tracing, and Docker-based deployment.

#### Q2. Why did you use microservices?

The business capabilities are independent. User identity, catalogue, recharge, payment, and notification logic have different data, scaling needs, and failure modes. Microservices allow each capability to be developed and maintained separately while communicating through APIs and events.

#### Q3. What is the role of API Gateway?

The API Gateway is the single entry point. It routes external requests to internal services, hides service ports from clients, and creates a stable API surface for frontend and Postman users.

#### Q4. What is Eureka used for?

Eureka is service discovery. Services register themselves with Eureka, and other services can discover them by name. This avoids hardcoded service addresses.

#### Q5. What does Config Server do?

Config Server centralizes application configuration so each service does not need duplicated settings. This is useful when moving between local, test, and production environments.

#### Q6. Why separate databases?

Separate databases enforce service ownership. User service owns user data, payment service owns payment data, and so on. This prevents tight coupling and makes services independent.

#### Q7. How does recharge initiation work?

Recharge service receives user ID, mobile number, plan ID, and payment method. It calls operator service to validate the plan, copies plan details into a recharge record, sets status to `PENDING`, saves it, and publishes a notification event.

#### Q8. Why is payment separate from recharge?

Creating a recharge request is not the same as completing payment. Separating them allows a clear pending state, OTP verification, failure handling, and auditability.

#### Q9. How does OTP payment work?

Payment initiation creates a pending payment, generates a secure six-digit OTP, saves an expiry time, and sends a notification event. OTP verification loads the payment, checks pending status, expiry, and match, then marks payment as successful.

#### Q10. Why use SecureRandom?

`SecureRandom` is suitable for security-sensitive randomness. Regular `Random` is predictable and should not be used for OTPs.

#### Q11. What happens if OTP expires?

The payment service marks the payment as `FAILED`, saves it, and returns an error telling the user to initiate a new payment.

#### Q12. What happens if notification fails?

Payment/recharge services catch notification publishing failures and log warnings. The main transaction is not blocked by notification failure. In production, retry and dead-letter queues should be added.

#### Q13. How is Redis used?

Redis caches repeated reads such as recharge history. The first request loads from PostgreSQL and later requests can return from cache. Cache entries are evicted when recharge records change.

#### Q14. What is a circuit breaker?

A circuit breaker prevents repeated calls to a failing service. In OmniCharge, recharge service uses a circuit breaker around operator service calls so failures return quickly instead of causing long timeouts.

#### Q15. How do services communicate?

They communicate synchronously through HTTP/Feign when immediate data is required, such as recharge service validating a plan. They communicate asynchronously through RabbitMQ when the work can happen later, such as notification delivery.

#### Q16. How is authentication handled across services?

User service issues JWT tokens. Clients send the token in the Authorization header. Each protected service validates the token with its security filter and applies role-based access.

#### Q17. What are DTOs and why use them?

DTOs define API request and response shapes. They keep external API payloads separate from database entities and allow validation annotations at the API boundary.

#### Q18. What is global exception handling?

It is a centralized way to convert exceptions into consistent HTTP responses. It avoids repetitive try/catch logic in controllers.

#### Q19. How would you scale this system?

Scale stateless services horizontally behind the gateway, use database connection pooling, tune Redis and RabbitMQ, add metrics dashboards, deploy with Kubernetes, and separate read/write workloads where needed.

#### Q20. What would you improve before production?

I would add refresh tokens, idempotency keys, dead-letter queues, secret management, Flyway migrations, Testcontainers integration tests, centralized logging, Prometheus/Grafana metrics, HTTPS, image scanning, and a real SMS/email provider.

#### Q21. How do you prevent duplicate payments?

Payment service checks whether a payment already exists for the recharge ID before creating a new one. This prevents multiple payment records for the same recharge.

#### Q22. Why store transaction ID?

Transaction ID is the external lookup identifier. It is easier to share with users and support teams than an internal numeric database ID.

#### Q23. Why clear OTP after success?

Clearing OTP prevents reuse and reduces sensitive data retention.

#### Q24. What is the role of RabbitMQ exchange and routing key?

The exchange receives messages from producers. Routing keys decide which queue receives the message. Notification service consumes from the queue.

#### Q25. What is the role of Docker Compose?

Docker Compose defines and starts the full local system, including infrastructure and application services, so the project can be run consistently on any machine with Docker.

### 36. File-by-File Source Walkthrough

#### Root Files

| File | Explanation |
|---|---|
| `docker-compose.yml` | Defines all infrastructure, backend, and frontend containers |
| `init-db.sh` | Creates service-specific PostgreSQL databases |
| `.env` | Holds optional environment variables for email/SMS credentials |
| `FastBuild.ps1` | Helper script for faster build flow |
| `TestEmail.ps1` | Helper script for email testing |
| `TestFeatures.ps1` | Helper script for feature testing |
| `UpdateDockerfiles.ps1` | Helper script for Dockerfile updates |
| `replace_secrets.ps1` | Helper script for secret replacement |
| `FLOWS_DIAGRAMS_USECASES.md` | Additional flow and use-case diagrams |
| `omnicharge_system_architecture.svg` | Architecture image asset |
| `README.md` | Main documentation file |

#### Backend Common Structure

Most business services follow this structure:

```text
src/main/java/com/lpu/<service>/
|-- controller/
|-- service/
|-- repository/
|-- entity/
|-- dto/
|-- config/
|-- security/
|-- exception/
|-- aspect/
+-- <ServiceApplication>.java
```

Why this structure matters:

- Controllers handle HTTP.
- Services handle business logic.
- Repositories handle persistence.
- Entities represent database tables.
- DTOs represent API payloads.
- Config classes wire infrastructure.
- Security classes handle JWT and authorization.
- Exception handlers standardize errors.
- Aspects handle cross-cutting logging/auditing.

### 37. Data Consistency Strategy

OmniCharge does not use a single distributed database transaction across services. That is intentional. Distributed transactions are complex and often avoided in microservices.

Instead:

- Recharge service creates a pending recharge.
- Payment service creates and completes payment separately.
- Notification service processes events asynchronously.
- Status endpoints and future Saga logic can reconcile states.

Interview explanation:

> This is eventual consistency. Not every service changes state in one database transaction. Instead, each service owns its transaction, and the system moves through clear states.

Future production improvement:

- Add Saga orchestration or choreography.
- Add idempotency keys.
- Add outbox pattern for reliable event publishing.
- Add reconciliation jobs for stuck pending records.

### 38. Idempotency Design Recommendation

Payment initiation should ideally be idempotent.

Problem:

```text
User double-clicks Pay
Frontend retries after timeout
Network request reaches server twice
```

Current protection:

- Payment service checks existing payment by `rechargeId`.

Production improvement:

- Add `Idempotency-Key` header.
- Store request hash and response.
- Return same response for duplicate key.

Why:

> Idempotency prevents duplicate financial operations during retries.

### 39. Outbox Pattern Recommendation

Current behavior:

```text
Save payment
Publish RabbitMQ notification
```

Potential issue:

```text
Payment saved successfully
RabbitMQ publish fails
Notification is lost
```

Production solution:

```text
Save payment and outbox_event in same DB transaction
Background worker publishes event
Mark event as published
Retry failed events
```

Interview explanation:

> The outbox pattern makes event publishing reliable without needing distributed transactions.

### 40. Dead Letter Queue Recommendation

If notification processing fails repeatedly, messages should not be lost.

Recommended RabbitMQ design:

```text
notification.exchange
        |
        v
notification.queue
        |
        +-- success --> processed
        |
        +-- repeated failure --> notification.dlq
```

DLQ benefits:

- Failed messages can be inspected.
- Operators can replay messages.
- Bugs do not silently drop events.

### 41. Database Migration Recommendation

For production, schema changes should be versioned.

Recommended tools:

- Flyway
- Liquibase

Example migration naming:

```text
V1__create_users_table.sql
V2__create_otp_records_table.sql
V3__add_enabled_to_users.sql
```

Why:

> Hibernate auto-update is convenient for learning, but production systems need repeatable, reviewed migrations.

### 42. Security Hardening Recommendation

Production security improvements:

- Use HTTPS.
- Store JWT secret in a secrets manager.
- Rotate secrets.
- Add refresh tokens and short access-token expiry.
- Add rate limits to login and OTP endpoints.
- Add account lockout after repeated failures.
- Store OTP hashes instead of raw OTPs.
- Do not return demo OTP in any production response.
- Add CSRF strategy if using cookies.
- Add CORS allowlist instead of `*`.
- Add audit logs for admin operations.

### 43. Performance Tuning Recommendation

Potential performance improvements:

- Add database indexes on frequently queried columns.
- Index `email`, `mobile_number`, `transaction_id`, `recharge_id`, `user_id`, `status`.
- Tune HikariCP connection pools.
- Cache operator/plan lists.
- Add Redis TTLs based on data change frequency.
- Use pagination for all admin lists.
- Avoid N+1 database queries.
- Add async notification processing with retries.

Recommended indexes:

```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_recharges_user_id ON recharges(user_id);
CREATE INDEX idx_recharges_status ON recharges(status);
CREATE INDEX idx_payments_transaction_id ON payments(transaction_id);
CREATE INDEX idx_payments_recharge_id ON payments(recharge_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
```

### 44. Monitoring Dashboard Recommendation

A production dashboard should show:

- Requests per service.
- Error rate per service.
- Latency p50/p95/p99.
- Database connection pool usage.
- RabbitMQ queue depth.
- Redis hit/miss rate.
- JVM memory and CPU.
- Container restarts.
- Payment success/failure/pending counts.
- Recharge success/failure/pending counts.

Recommended tools:

- Prometheus
- Grafana
- Loki/ELK for logs
- Zipkin/Jaeger for tracing

### 45. Deployment Options

Local deployment:

```text
Docker Compose
```

Production-style deployment:

```text
Kubernetes
```

Cloud options:

- AWS ECS/EKS
- Azure AKS
- Google GKE
- Docker Swarm for smaller environments

Production deployment components:

- Container registry.
- Kubernetes manifests or Helm charts.
- Ingress controller.
- TLS certificate.
- Secrets manager.
- Managed PostgreSQL.
- Managed Redis.
- Managed RabbitMQ or cloud queue service.
- Observability stack.

### 46. Admin Dashboard Requirements

An industry-standard admin dashboard should provide:

- Total users.
- Active/inactive users.
- Total operators.
- Active/inactive operators.
- Total plans.
- Recent recharges.
- Payment volume.
- Revenue.
- Failed payments.
- Pending payments.
- Notification delivery status.
- Search and filters.
- Export reports.
- Audit history.

Current frontend contains admin pages for overview, users, operators, plans, payments, recharges, notifications, and API console.

### 47. User Dashboard Requirements

A user dashboard should provide:

- User profile summary.
- Quick recharge.
- Browse operators.
- Browse plans.
- Recharge history.
- Payment history.
- Notifications.
- Password update.
- Logout.

Current frontend includes pages for dashboard, browse plans, recharge, history, profile, and notifications.

### 48. Documentation Maintenance Guide

When adding a new endpoint:

1. Add controller method.
2. Add service method.
3. Add DTOs if needed.
4. Add repository query if needed.
5. Add tests.
6. Add Swagger annotation.
7. Add frontend service method.
8. Add Redux slice action if needed.
9. Add page/component integration.
10. Update README endpoint table.
11. Update test flow if it affects user journey.

When adding a new service:

1. Create Spring Boot project.
2. Add Dockerfile.
3. Add database if needed.
4. Add config server settings.
5. Register with Eureka.
6. Add gateway route.
7. Add security config.
8. Add health checks.
9. Add docker-compose service.
10. Add README service section.

### 49. Glossary

| Term | Meaning |
|---|---|
| API Gateway | Single entry point for backend APIs |
| DTO | Data Transfer Object used for request/response payloads |
| Entity | Java object mapped to database table |
| Repository | Spring Data component for database access |
| JWT | Signed authentication token |
| Eureka | Service registry and discovery server |
| RabbitMQ | Message broker for async communication |
| Redis | In-memory cache |
| Zipkin | Distributed tracing tool |
| Feign | Declarative HTTP client |
| Circuit Breaker | Pattern that stops repeated calls to failing services |
| Cache Eviction | Removing stale cached values |
| OTP | One-time password |
| BCrypt | Password hashing algorithm |
| JaCoCo | Java test coverage tool |

| Docker Compose | Multi-container local orchestration |

### 50. Detailed Interview Q&A Bank

Use this section for viva, demo explanation, project review, or technical HR rounds. The answers are intentionally written in a spoken style so they can be memorized and adapted.

#### Q1. Give a high-level overview of the system.

OmniCharge is a microservices-based mobile recharge and payment platform. It has separate services for users, operators, recharges, payments, and notifications. The frontend talks to the API Gateway. The gateway routes requests to the correct service. Eureka handles service discovery, Config Server centralizes configuration, PostgreSQL stores service-owned data, Redis caches repeated reads, RabbitMQ handles asynchronous notifications, and Zipkin traces distributed requests.

#### Q2. Why did you choose Spring Boot?

Spring Boot reduces boilerplate and gives production-ready features such as embedded servers, dependency injection, configuration management, validation, security integration, actuator support, and excellent ecosystem support for Spring Cloud. For a microservices backend, it provides a mature and industry-standard foundation.

#### Q3. Why did you use Spring Cloud?

Spring Cloud provides infrastructure patterns required by microservices: API Gateway, Eureka service discovery, Config Server, OpenFeign clients, and integration with resilience patterns. These are common in distributed Java systems.

#### Q4. What is the role of Docker in your project?

Docker packages every service and infrastructure dependency into containers. This makes the project easier to run consistently on different machines. Docker Compose starts PostgreSQL, RabbitMQ, Redis, Zipkin, Config Server, Eureka, API Gateway, backend services, and frontend together.

#### Q5. Why do you have one PostgreSQL container but multiple databases?

For local development, one PostgreSQL container is simpler and lighter. Inside it, each service still gets its own logical database: `userdb`, `operatordb`, `rechargedb`, `paymentdb`, and `notificationdb`. This preserves the database-per-service pattern while keeping local setup manageable.

#### Q6. What is the database-per-service pattern?

It means each microservice owns its own database schema and data. Other services are not supposed to directly query that database. They should communicate through APIs or events. This prevents tight coupling and lets services evolve independently.

#### Q7. What is tight coupling in microservices?

Tight coupling means one service depends too heavily on another service's internal implementation, such as directly reading its database tables. That makes changes risky. OmniCharge reduces coupling by using service APIs and RabbitMQ events.

#### Q8. Why does recharge service call operator service?

Recharge service needs plan details before creating a recharge. It does not own plan data, so it calls operator service through Feign to validate the plan ID and receive plan name, operator name, amount, and validity.

#### Q9. Why not duplicate plan data inside recharge service?

Duplicating active catalogue data would cause inconsistency. Operator service should own the latest plan data. Recharge service only stores a snapshot after the user selects a plan so the user's historical recharge remains accurate.

#### Q10. What is a snapshot in this context?

A snapshot means storing selected plan details like operator name, plan name, amount, and validity inside the recharge record at the time of purchase. If the operator later changes the plan price, the old recharge history still shows what the user actually selected then.

#### Q11. What is synchronous communication?

Synchronous communication means one service waits for another service to respond. In OmniCharge, recharge service synchronously calls operator service because it cannot create a recharge without plan validation.

#### Q12. What is asynchronous communication?

Asynchronous communication means the producer sends a message and does not wait for the consumer to complete the work. OmniCharge uses RabbitMQ for notification events so payment and recharge operations are not blocked by notification delivery.

#### Q13. Why is RabbitMQ better than directly calling notification service?

Direct calls create runtime dependency. If notification service is slow or down, payment could become slow or fail. RabbitMQ decouples them. Payment service publishes an event, and notification service processes it separately.

#### Q14. What is a message broker?

A message broker is middleware that receives messages from producers and delivers them to consumers. RabbitMQ is the broker in this project.

#### Q15. What is an exchange in RabbitMQ?

An exchange receives messages and routes them to queues based on routing rules. Services publish to the exchange instead of directly to consumers.

#### Q16. What is a queue?

A queue stores messages until a consumer processes them. Notification service consumes messages from the notification queue.

#### Q17. What is a routing key?

A routing key helps RabbitMQ decide where a message should go. It is used with exchanges to route messages to the correct queue.

#### Q18. What is Redis used for?

Redis is used as a fast in-memory cache. Recharge history and catalogue-style reads can be served faster when repeated requests hit Redis instead of PostgreSQL.

#### Q19. What is cache eviction?

Cache eviction means removing cached data when the original data changes. For example, when a recharge is created or updated, recharge history cache should be evicted so stale data is not returned.

#### Q20. What is JWT?

JWT is a signed token that carries user identity and role information. After login, the frontend sends the token in the `Authorization` header. Backend services validate the token before allowing protected operations.

#### Q21. Why use JWT instead of sessions?

JWT supports stateless authentication. Services can validate the token without storing server-side session data. This fits microservices because each service can independently authenticate the request.

#### Q22. What is the disadvantage of JWT?

JWTs are harder to revoke immediately unless you maintain a blacklist or use short expiry with refresh tokens. They must also be protected carefully because whoever has the token can use it until expiry.

#### Q23. What is BCrypt?

BCrypt is a password hashing algorithm. It salts and hashes passwords and is intentionally slow, making brute-force attacks more difficult.

#### Q24. Why should passwords never be stored directly?

If the database leaks, plain-text passwords would immediately expose user accounts. Hashing means attackers get only irreversible hashes, not original passwords.

#### Q25. What is role-based access control?

Role-based access control allows or blocks operations based on the user's role. In OmniCharge, normal users can recharge and view their history, while admins can manage users, operators, plans, and platform-wide records.

#### Q26. What are the roles in this project?

The project uses `ROLE_USER` and `ROLE_ADMIN`.

#### Q27. Why is first admin registration separate?

When the system is fresh, no admin exists yet. `register-first-admin` bootstraps the first admin. After that, additional admin creation should require an existing admin token.

#### Q28. What is the payment transaction ID?

It is a business-friendly unique identifier such as `TXN4A8B2C1D3E5F`. It helps users, admins, and support teams identify a transaction without exposing internal database IDs.

#### Q29. Why does payment have OTP?

OTP adds a verification step before completing a financial transaction. It confirms that the user has access to the registered email/mobile destination and reduces accidental or unauthorized payment completion.

#### Q30. Why is OTP valid for only 5 minutes?

Short expiry reduces the risk of reuse or compromise. OTPs should be temporary.

#### Q31. Why clear OTP after successful verification?

After payment succeeds, the OTP is no longer needed. Clearing it prevents reuse and reduces sensitive data retention.

#### Q32. What happens if OTP is wrong?

The payment service rejects the request and keeps the payment pending unless other business rules change it.

#### Q33. What happens if OTP is expired?

The payment service marks the payment as failed and asks the user to initiate a new payment.

#### Q34. What happens if someone tries to verify OTP twice?

After the first success, the payment status is no longer `PENDING`. The service rejects later verification attempts because payment is already completed.

#### Q35. How do you prevent duplicate payment creation?

Payment service checks whether a payment already exists for the same recharge ID. If it exists, it rejects another payment initiation.

#### Q36. What is idempotency?

Idempotency means repeated identical requests produce the same result without causing duplicate side effects. It is important for payments because retries and double-clicks can otherwise create duplicate transactions.

#### Q37. Does this project fully implement idempotency keys?

It prevents duplicate payment per recharge ID, but a full production implementation should add an `Idempotency-Key` header and store request/response mapping.

#### Q38. What is a circuit breaker?

A circuit breaker stops repeated calls to a failing dependency. If operator service fails repeatedly, recharge service can fail quickly with a fallback instead of waiting on long timeouts.

#### Q39. Why is circuit breaker important?

It prevents cascading failure. Without it, one slow service can make all callers slow, eventually exhausting threads and resources.

#### Q40. What is cascading failure?

Cascading failure happens when one failing service causes other services to slow down or fail, spreading the problem through the system.

#### Q41. What is Zipkin?

Zipkin is a distributed tracing tool. It helps track a request as it moves through multiple services.

#### Q42. Why is tracing needed in microservices?

In a monolith, a request usually stays in one application. In microservices, one request can touch many services. Tracing shows where time is spent and where failures occur.

#### Q43. What is Swagger?

Swagger/OpenAPI documents REST APIs and provides a browser UI to test endpoints. It is useful for developers, evaluators, and frontend integration.

#### Q44. Why use DTOs?

DTOs define request and response contracts. They prevent exposing database entities directly and allow validation rules on incoming data.

#### Q45. Why use entities separately from DTOs?

Entities represent database tables and may include internal fields. DTOs represent external API shape. Keeping them separate protects internal design and improves API stability.

#### Q46. What is repository layer?

The repository layer handles database access using Spring Data JPA. It abstracts SQL queries and persistence operations.

#### Q47. What is service layer?

The service layer contains business rules such as checking duplicate users, validating plan existence, creating pending recharge, generating OTP, and calculating revenue.

#### Q48. What is controller layer?

The controller layer maps HTTP requests to service methods, validates request bodies, and returns HTTP responses.

#### Q49. What is global exception handling?

It catches exceptions in one centralized place and converts them into consistent API responses. This avoids repetitive error handling inside each controller.

#### Q50. What is validation in Spring Boot?

Spring validation uses annotations like `@NotBlank`, `@Email`, `@Size`, `@Pattern`, `@Min`, and `@NotNull` to reject invalid input before business logic runs.

#### Q51. How is mobile number validated?

DTOs use a regex pattern requiring exactly 10 digits: `^[0-9]{10}$`.

#### Q52. How is payment method validated?

The service converts the request string into an enum value. If conversion fails, it throws an error listing allowed methods: `UPI`, `CREDIT_CARD`, `DEBIT_CARD`, and `WALLET`.

#### Q53. What is the difference between soft delete and hard delete for operators?

Soft delete deactivates the operator but keeps it in the database. Hard delete permanently removes it. Soft delete is safer because history and audit data remain meaningful.

#### Q54. Why should production systems prefer soft delete?

Soft delete preserves historical data and reduces accidental permanent data loss.

#### Q55. What is a revenue endpoint?

It aggregates successful transaction/recharge amounts and status counts for admin dashboards.

#### Q56. Why have separate recharge revenue and payment revenue?

Recharge revenue describes recharge records. Payment revenue describes financial transactions. Keeping both lets admins compare business order state and payment state.

#### Q57. What is the frontend's role?

The frontend provides user and admin interfaces. It calls backend APIs through the gateway, stores JWT state, protects routes, and displays recharge, payment, plan, and notification data.

#### Q58. What is Redux used for?

Redux manages shared frontend state such as authentication, operators, recharges, payments, notifications, and dashboard data.

#### Q59. Why use Axios?

Axios simplifies HTTP requests, lets us configure a shared base URL, attach JWT headers, and handle responses/errors consistently.

#### Q60. What is a protected route?

A protected route prevents unauthenticated users from opening pages that require login. Admin routes additionally check admin role.

#### Q61. What is CORS?

CORS controls which frontend origins can call backend APIs. During development, CORS may be open, but production should use an allowlist.

#### Q62. What is a health check?

A health check tells Docker or orchestration tools whether a service is running and ready. Docker Compose uses health checks for dependencies such as PostgreSQL, RabbitMQ, Redis, Config Server, and Eureka.

#### Q63. Why does startup order matter?

Business services depend on infrastructure and discovery/config services. If they start too early, they may fail to connect. Health checks and restart policies help manage this.

#### Q64. What is `restart: on-failure`?

It tells Docker to restart a service if it exits with failure. This helps services recover after dependent infrastructure becomes ready.

#### Q65. What is JaCoCo?

JaCoCo is a Java code coverage tool. It shows which lines and branches are covered by tests.



#### Q68. How would you deploy this to production?

I would containerize each service, push images to a registry, deploy through Kubernetes or ECS, use managed PostgreSQL/Redis/RabbitMQ, add secrets management, HTTPS, monitoring, centralized logging, and CI/CD quality gates.

#### Q69. How would you handle secrets?

Use environment variables only for local development. In production, use a secrets manager such as AWS Secrets Manager, Azure Key Vault, HashiCorp Vault, or Kubernetes secrets with encryption.

#### Q70. What is the biggest limitation of this project?

It is a strong learning and demonstration system, but production payments need stronger guarantees: idempotency keys, outbox pattern, real payment gateway integration, retries, dead-letter queues, audit logs, and compliance controls.

#### Q71. How would you integrate a real payment gateway?

Create a payment provider abstraction, call the gateway during payment initiation, store provider transaction ID, verify provider callback/webhook, update payment status, and publish success/failure events.

#### Q72. How would you add refunds?

Add refund endpoint, validate successful payment, call payment gateway refund API, create refund record or update payment status to `REFUNDED`, publish refund notification, and store audit trail.

#### Q73. How would you add wallet payments?

Create wallet service with balance table, add debit/credit operations, enforce transaction isolation, integrate with payment service, and ensure idempotent wallet debit.

#### Q74. How would you add bill payment utilities?

Add utility operator/service domain, bill fetch API, bill payment initiation, provider reference ID, payment integration, and notification events. Reuse gateway, payment, notification, discovery, and config infrastructure.

#### Q75. How would you add rate limiting?

Use gateway-level rate limiting with Redis or in-memory token bucket rules. Apply stricter limits to login, OTP send, and payment endpoints.

#### Q76. How would you prevent OTP abuse?

Add per-mobile/email rate limits, cooldown windows, failed-attempt counters, OTP expiry, account lockout after repeated failures, and audit logs.

#### Q77. How would you make notifications reliable?

Use outbox pattern, RabbitMQ publisher confirms, consumer acknowledgements, retries, dead-letter queues, and monitoring for queue depth/failures.

#### Q78. How would you debug "payment succeeded but notification not sent"?

Check payment database status, payment service logs, RabbitMQ exchange/queue, notification service logs, notification database, and DLQ if configured.

#### Q79. How would you debug "recharge cannot initiate"?

Check gateway route, JWT, recharge service logs, operator service health, Eureka registration, plan ID existence, circuit breaker logs, and PostgreSQL connectivity.

#### Q80. How would you debug "frontend login works but profile fails"?

Check whether token is stored, Authorization header is attached, token is not expired, gateway route works, user service security filter accepts token, and `/api/auth/profile` receives the header.

#### Q81. What is the difference between authentication and authorization?

Authentication verifies who the user is. Authorization verifies what the user is allowed to do.

#### Q82. What is `@PreAuthorize`?

It is a Spring Security annotation that checks authorization before method execution. Operator write endpoints use it for admin-only operations.

#### Q83. What is `@Valid`?

It triggers validation annotations on request DTOs. If validation fails, the controller method should not proceed normally.

#### Q84. What is `@RestController`?

It marks a class as a REST controller where methods return response bodies directly as JSON.

#### Q85. What is `@Service`?

It marks a class as a service-layer Spring bean containing business logic.

#### Q86. What is `@Repository`?

It marks or represents a persistence component. Spring Data repositories provide database operations.

#### Q87. What is `@Entity`?

It marks a Java class as a JPA entity mapped to a database table.

#### Q88. What is `@Cacheable`?

It tells Spring to cache method results. Later calls with the same key can return cached data.

#### Q89. What is `@CacheEvict`?

It removes cache entries when data changes.

#### Q90. What is `@CircuitBreaker`?

It applies Resilience4J circuit breaker logic to a method and can route failures to a fallback method.

#### Q91. What is Feign?

Feign creates HTTP clients from Java interfaces. It reduces boilerplate when one service calls another service.

#### Q92. What is the payment service's critical business rule?

A payment can only be completed if it exists, is pending, has a non-expired OTP, and the OTP matches.

#### Q93. What is the recharge service's critical business rule?

A recharge can only be initiated for a valid plan and starts as pending until payment completes.

#### Q94. What is the operator service's critical business rule?

Plans belong to operators, and write operations should be admin-only.

#### Q95. What is the user service's critical business rule?

Only valid users with correct credentials or OTP can receive JWT tokens, and admin operations require admin role.

#### Q96. What is the notification service's critical business rule?

Notifications must be stored with user/mobile/type/status/read state so users and admins can retrieve them later.

#### Q97. Why is a README this detailed useful?

For evaluation and interviews, the README becomes a complete project defense document. It explains not only what was built, but why each architecture decision was made.

#### Q98. How do you prove the project works?

Start Docker Compose, show services in Eureka, use Swagger or frontend to register admin/user, add operators/plans, initiate recharge, initiate payment, verify OTP from logs/email, show success records in database and notification history.

#### Q99. What is the most important flow in the project?

The most important flow is recharge initiation followed by OTP-based payment verification because it touches user authentication, operator validation, recharge state, payment state, RabbitMQ notification, and database persistence.

#### Q100. How would you summarize your learning from this project?

This project demonstrates real microservice design patterns: service boundaries, API Gateway, service discovery, centralized config, database ownership, async messaging, caching, security, testing, observability, and Dockerized deployment.

### 51. Endpoint-by-Endpoint Talking Points

This section helps explain not just what each endpoint does, but why it exists.

#### Auth Endpoints

| Endpoint | Why It Exists | Interview Talking Point |
|---|---|---|
| `POST /api/auth/register` | Allows customer onboarding | Validates data, hashes password, creates user |
| `POST /api/auth/register-first-admin` | Bootstraps system administration | Solves first-admin problem in fresh deployments |
| `POST /api/auth/register-admin` | Adds more admins safely | Requires admin role so public users cannot self-promote |
| `POST /api/auth/login` | Authenticates users | Returns JWT for stateless access |
| `POST /api/auth/google-login` | Supports social login route | Shows extensibility of auth design |
| `POST /api/auth/oauth2/google-login` | Alternate OAuth route | Useful for frontend/provider path compatibility |
| `POST /api/auth/verify-otp` | Confirms registration email OTP | Adds verification step after registration |
| `POST /api/auth/resend-otp` | Handles missed/expired OTP | Improves user experience |
| `POST /api/auth/otp/send` | Starts mobile OTP login | Supports passwordless login flow |
| `POST /api/auth/otp/verify` | Completes mobile OTP login | Returns JWT after OTP match |
| `GET /api/auth/profile` | Shows current user | Reads identity from JWT |
| `PUT /api/auth/update-profile` | Lets user update profile | Uses JWT email, not request email |
| `POST /api/auth/forgot-password` | Starts password recovery | Generates reset path/token |
| `POST /api/auth/reset-password` | Completes password recovery | Validates new and confirm password |
| `PUT /api/auth/update-password` | Authenticated password change | Requires current password |
| `GET /api/auth/users` | Admin user management | Paginated list prevents huge responses |
| `GET /api/auth/users/{id}` | Admin detail view | Useful for support/admin screens |
| `DELETE /api/auth/users/{id}` | Admin deletion | Removes user record when required |
| `PUT /api/auth/users/{id}/toggle-status` | Admin disable/enable | Safer than deletion for suspicious accounts |
| `GET /api/auth/users/count` | Admin dashboard metric | Simple KPI endpoint |
| `GET /api/auth/users/search` | Admin search | Supports user support workflows |

#### Operator Endpoints

| Endpoint | Why It Exists | Interview Talking Point |
|---|---|---|
| `GET /api/operators` | Public catalogue list | Users need active operators before selecting plans |
| `GET /api/operators/{id}` | Operator detail | Direct lookup by ID |
| `GET /api/operators/{id}/plans` | Plans for one operator | Main browse-plans flow |
| `GET /api/operators/plans/{planId}` | Plan detail | Recharge service uses this through Feign |
| `GET /api/operators/plans` | All plans | Supports cross-operator browsing |
| `POST /api/operators/add` | Admin creates operators | Catalogue management |
| `POST /api/operators/{id}/plans/add` | Admin creates plans | Plans are child records of operators |
| `PUT /api/operators/{id}/update` | Admin edits operator | Maintains catalogue accuracy |
| `PUT /api/operators/plans/{planId}/update` | Admin edits plan | Updates plan benefits/pricing |
| `PUT /api/operators/{id}/activate` | Restore operator | Supports soft delete recovery |
| `DELETE /api/operators/{id}/deactivate` | Soft delete | Hides operator without losing history |
| `DELETE /api/operators/{id}/delete` | Hard delete | Permanent cleanup when safe |
| `DELETE /api/operators/plans/{planId}/delete` | Remove plan | Admin catalogue maintenance |
| `GET /api/operators/admin/all` | Admin list including inactive | Admin needs full view |
| `GET /api/operators/admin/search` | Admin search including inactive | Admin support and cleanup |
| `GET /api/operators/search` | Public active search | User-friendly browsing |
| `GET /api/operators/count` | Dashboard metric | Counts active operators |

#### Recharge Endpoints

| Endpoint | Why It Exists | Interview Talking Point |
|---|---|---|
| `POST /api/recharges/initiate` | Creates pending recharge | Main business order endpoint |
| `GET /api/recharges/{id}` | Fetch recharge | Detail page/support lookup |
| `GET /api/recharges/user/{userId}` | User history | Cached and paginated |
| `GET /api/recharges/mobile/{mobile}` | Mobile lookup | Useful for customer support |
| `PUT /api/recharges/{id}/cancel` | Cancel pending recharge | Only pending records should be cancellable |
| `PUT /api/recharges/{id}/status` | Update status | Internal/admin status transition |
| `GET /api/recharges/status/{status}` | Filter by status | Admin operations and reports |
| `GET /api/recharges/operator/{operatorName}` | Filter by operator | Operator-level reporting |
| `GET /api/recharges/recent` | Recent list | Dashboard data |
| `GET /api/recharges` | Admin all records | Paginated admin management |
| `DELETE /api/recharges/{id}` | Admin cleanup | Record deletion if needed |
| `GET /api/recharges/count` | KPI | Total recharge count |
| `GET /api/recharges/revenue` | Revenue KPI | Aggregates successful recharge revenue |

#### Payment Endpoints

| Endpoint | Why It Exists | Interview Talking Point |
|---|---|---|
| `POST /api/payments/initiate` | Creates payment and OTP | First payment step |
| `POST /api/payments/verify-otp` | Completes payment | Second payment step |
| `GET /api/payments/{id}` | Payment detail | Lookup by internal ID |
| `GET /api/payments/user/{userId}` | User payment history | User account page |
| `GET /api/payments/transaction/{txnId}` | Transaction lookup | Support-friendly lookup |
| `GET /api/payments/recharge/{rechargeId}` | Payment for recharge | Connects order to payment |
| `GET /api/payments/status/{status}` | Status filter | Admin reports |
| `GET /api/payments/method/{method}` | Method filter | Analyze UPI/card/wallet usage |
| `GET /api/payments` | Admin all payments | Paginated admin view |
| `DELETE /api/payments/{id}` | Admin cleanup | Controlled deletion |
| `GET /api/payments/count` | KPI | Total payment count |
| `GET /api/payments/revenue` | Revenue KPI | Total successful payment revenue |

#### Notification Endpoints

| Endpoint | Why It Exists | Interview Talking Point |
|---|---|---|
| `POST /api/notifications/send` | Manual/internal send | Supports RabbitMQ listener and Swagger testing |
| `GET /api/notifications/{id}` | Notification detail | Lookup by ID |
| `GET /api/notifications/user/{userId}` | User notification history | User inbox |
| `GET /api/notifications/mobile/{mobile}` | Mobile lookup | Support use case |
| `GET /api/notifications/type/{type}` | Type filter | SMS/EMAIL/PUSH filter |
| `GET /api/notifications/unread/user/{userId}` | Unread inbox | User notification UX |
| `GET /api/notifications/unread/count/{userId}` | Badge count | Frontend notification badge |
| `PUT /api/notifications/{id}/mark-read` | Read status | User inbox state |
| `DELETE /api/notifications/{id}` | Delete one | Admin/user cleanup |
| `DELETE /api/notifications/user/{userId}/clear` | Clear all | User cleanup action |
| `GET /api/notifications` | Admin all notifications | Platform view |
| `GET /api/notifications/count` | KPI | Total notification count |

### 52. Architecture Tradeoff Matrix

| Decision | Benefit | Cost | Why It Is Acceptable |
|---|---|---|---|
| Microservices | Clear ownership and scalability | More operational complexity | Project demonstrates distributed systems |
| API Gateway | Single entry point | Gateway is critical path | Standard edge pattern |
| Eureka | Dynamic discovery | Extra service to run | Useful in container environments |
| Config Server | Centralized config | Startup dependency | Cleaner configuration management |
| RabbitMQ | Async decoupling | Eventual consistency | Notifications should not block payment |
| Redis | Faster repeated reads | Cache invalidation complexity | Used for read-heavy data |
| PostgreSQL per service DB | Strong service ownership | Cross-service joins unavailable | APIs/events replace direct joins |
| JWT | Stateless auth | Token revocation complexity | Good for distributed APIs |
| Docker Compose | Easy local orchestration | Not production-grade alone | Perfect for evaluation/local demo |
| OTP payment | Safer payment confirmation | Extra user step | Realistic financial UX |

### 53. Service Failure Debugging Guide

#### Gateway Fails

Symptoms:

- `http://localhost:8080` not opening.
- All API calls fail through gateway.

Check:

```powershell
docker logs omnicharge-api-gateway
docker ps
```

Likely causes:

- Discovery server not ready.
- Gateway container failed.
- Port 8080 already used.

#### User Service Fails

Symptoms:

- Login/register fail.
- Profile endpoint fails.

Check:

```powershell
docker logs omnicharge-user-service
docker exec -it omnicharge-postgres psql -U postgres -d userdb -c "SELECT COUNT(*) FROM users;"
```

Likely causes:

- Database connection issue.
- JWT secret mismatch.
- Validation failure.
- Email/SMS optional config issue.

#### Operator Service Fails

Symptoms:

- Browse plans fails.
- Recharge initiation fails with operator service unavailable.

Check:

```powershell
docker logs omnicharge-operator-service
docker exec -it omnicharge-postgres psql -U postgres -d operatordb -c "SELECT COUNT(*) FROM operators;"
```

Likely causes:

- Redis unavailable.
- Database unavailable.
- Service not registered in Eureka.

#### Recharge Service Fails

Symptoms:

- `/api/recharges/initiate` fails.
- History endpoints fail.

Check:

```powershell
docker logs omnicharge-recharge-service
docker logs omnicharge-operator-service
docker logs omnicharge-rabbitmq
```

Likely causes:

- Operator service down.
- Plan ID invalid.
- Circuit breaker open.
- RabbitMQ publish warning.

#### Payment Service Fails

Symptoms:

- OTP not generated.
- OTP verify fails.

Check:

```powershell
docker logs omnicharge-payment-service
docker exec -it omnicharge-postgres psql -U postgres -d paymentdb -c "SELECT id, status, otp_expiry FROM payments;"
```

Likely causes:

- Duplicate payment for recharge.
- Invalid method enum.
- Expired OTP.
- RabbitMQ unavailable.

#### Notification Service Fails

Symptoms:

- OTP not visible.
- Notification history empty.

Check:

```powershell
docker logs -f omnicharge-notification-service
```

Also inspect RabbitMQ:

```text
http://localhost:15672
```

Likely causes:

- RabbitMQ queue not receiving messages.
- Notification consumer not running.
- Email config missing.

### 54. Production Incident Examples

#### Incident 1: Users Report OTP Not Received

Investigation:

1. Check payment was created.
2. Check payment has OTP and expiry.
3. Check RabbitMQ queue depth.
4. Check notification service logs.
5. Check email/SMS provider logs.
6. Check notification database record.

Immediate mitigation:

- Allow resend OTP.
- Restart notification service if consumer stuck.
- Replay DLQ messages if configured.

Long-term fix:

- Add provider delivery status.
- Add retry with exponential backoff.
- Add DLQ and alerting.

#### Incident 2: Recharge Stuck in Pending

Investigation:

1. Check payment status for recharge ID.
2. If payment success but recharge pending, check status update path.
3. Check logs around payment success.
4. Run reconciliation query.

Immediate mitigation:

- Admin updates status if verified.

Long-term fix:

- Add Saga event from payment success to recharge status update.
- Add reconciliation scheduler.

#### Incident 3: High Latency on History Page

Investigation:

1. Check database query time.
2. Check Redis connectivity.
3. Check cache hit/miss logs.
4. Check pagination size.
5. Check indexes on `user_id` and `recharge_date`.

Fix:

- Add indexes.
- Tune cache TTL.
- Enforce max page size.

#### Incident 4: Gateway Returns 503

Investigation:

1. Check downstream service health.
2. Check Eureka registration.
3. Check gateway logs.
4. Check Docker network.

Fix:

- Restart unhealthy service.
- Confirm discovery server health.
- Wait for registration.

### 55. Advanced Design Discussion: Saga Pattern

Current simplified flow:

```text
Recharge PENDING -> Payment SUCCESS -> Notification SUCCESS
```

A production Saga could be:

```text
1. RechargeCreated event
2. PaymentInitiated event
3. PaymentSucceeded event
4. RechargeActivated command/event
5. NotificationSent event
```

If payment fails:

```text
PaymentFailed event -> RechargeMarkedFailed
```

If notification fails:

```text
NotificationFailed event -> retry/DLQ, payment remains success
```

Why Saga:

> It coordinates state across services without distributed transactions.

### 56. Advanced Design Discussion: CQRS

Current system uses the same service models for writes and reads.

CQRS improvement:

- Write model handles commands such as initiate recharge and verify payment.
- Read model handles dashboards, history, reports, and search.

Benefits:

- Faster admin dashboards.
- Optimized read schemas.
- Less load on write databases.

Cost:

- More architecture complexity.
- Event synchronization required.

### 57. Advanced Design Discussion: API Versioning

Current endpoints are unversioned:

```text
/api/payments/initiate
```

Production versioning:

```text
/api/v1/payments/initiate
/api/v2/payments/initiate
```

Why:

> API versioning lets teams change contracts without breaking existing clients.

### 58. Advanced Design Discussion: Audit Logging

Current services include audit aspects.

Audit logs should answer:

- Who performed the action?
- What action was performed?
- Which entity was affected?
- When did it happen?
- Was it successful?
- What IP/client made the request?

Admin actions especially need audit logs:

- Delete user.
- Toggle user status.
- Add/delete operator.
- Update plan price.
- Delete payment/recharge.

### 59. Advanced Design Discussion: Data Privacy

Sensitive data in this project:

- Passwords.
- OTPs.
- Email addresses.
- Mobile numbers.
- Payment details.
- Transaction IDs.

Production rules:

- Hash passwords.
- Hash OTPs or encrypt short-lived OTP records.
- Mask email/mobile in logs.
- Mask payment details.
- Avoid logging JWT tokens.
- Avoid exposing secrets in Git.
- Add retention policy for old OTPs.

### 60. Advanced Design Discussion: Compliance

If this became a real payment product, it would need:

- PCI-DSS considerations for card data.
- RBI/payment regulations depending on region.
- Data retention policy.
- User consent for notifications.
- Secure audit logs.
- Incident response process.
- Privacy policy and terms.

The current project is a simulation, so it avoids storing real card data.

### 61. Advanced Design Discussion: Reconciliation

Reconciliation means checking that records across services agree.

Example checks:

```text
Payment SUCCESS but Recharge PENDING
Payment FAILED but Recharge SUCCESS
Recharge PENDING older than 30 minutes
Notification missing for successful payment
```

Recommended scheduler:

```text
Every 10 minutes:
    find stuck pending records
    compare payment and recharge status
    fix or report inconsistencies
```

### 62. Advanced Design Discussion: Reporting

Admin reports can include:

- Daily successful recharge revenue.
- Failed payment rate.
- Top operators by revenue.
- Most purchased plans.
- Payment method distribution.
- Average transaction value.
- Pending recharge aging.
- Notification failure count.

Potential SQL/reporting tables:

```text
daily_revenue_summary
operator_revenue_summary
payment_method_summary
notification_delivery_summary
```

### 63. Advanced Design Discussion: Search

Current search:

- Search users by email.
- Search operators by name.
- Filter recharges by status/operator/mobile.
- Filter payments by status/method.
- Filter notifications by type/mobile/user.

Production search improvement:

- Add Elasticsearch/OpenSearch for full-text search across users, transactions, mobile numbers, and notifications.

### 64. Advanced Design Discussion: Admin API Console

The frontend includes an admin API console page. This is useful for project evaluation because:

- Admin can test APIs without leaving frontend.
- It demonstrates gateway integration.
- It helps debug tokens and response shape.
- It reduces dependency on Postman during demo.

Security note:

> In production, an API console should be restricted to internal admins or removed entirely.

### 65. Advanced Design Discussion: Frontend State

Frontend state categories:

- Auth state: token, role, user details.
- Operator state: operators, plans, selected plan.
- Recharge state: current recharge, history, filters.
- Payment state: current payment, OTP modal, status.
- Notification state: unread count, notification list.
- Dashboard state: counts and summaries.

Why Redux:

> Many pages need shared data such as auth token, user role, selected plan, and notification count. Redux centralizes that state.

### 66. Advanced Design Discussion: Environment Configuration

Local configuration:

- `.env`
- Docker Compose environment variables.
- Spring profiles.

Production configuration:

- Secrets manager.
- Config server backed by Git or secure config store.
- Environment-specific deployment manifests.

Do not hardcode:

- Database passwords.
- JWT secrets.
- Gmail passwords.
- Twilio tokens.
- OAuth client secrets.

### 67. Advanced Design Discussion: Logging

Good logs include:

- Service name.
- Request ID or trace ID.
- User ID where safe.
- Transaction ID.
- Recharge ID.
- Error message.
- Duration.

Bad logs include:

- Plain passwords.
- Raw JWT tokens.
- Full OTPs in production.
- Full card/payment details.

For demo, OTP may appear in logs so testers can complete the flow. For production, OTP should go only through secure delivery channels.

### 68. Advanced Design Discussion: API Contract Stability

Stable APIs should:

- Avoid removing fields suddenly.
- Add optional fields safely.
- Keep error response shape consistent.
- Version breaking changes.
- Document request and response examples.

This README helps contract stability by documenting every endpoint and payload.

### 69. Advanced Design Discussion: Dependency Management

Each service has its own `pom.xml`. This is realistic because services can have different dependencies.

Common dependencies:

- Spring Boot Web.
- Spring Data JPA.
- PostgreSQL driver.
- Spring Security.
- JWT libraries.
- Spring Cloud.
- OpenFeign.
- RabbitMQ.
- Redis.
- Lombok.
- Swagger/OpenAPI.
- JUnit/Mockito.

Production recommendation:

- Use a parent BOM or shared dependency management.
- Keep versions aligned.
- Scan dependencies for vulnerabilities.

### 70. Advanced Design Discussion: API Gateway Rate Limiting

Rate limiting protects the system from abuse.

High-risk endpoints:

- Login.
- Register.
- OTP send.
- OTP verify.
- Payment initiate.

Example rules:

```text
Login: 5 attempts/minute/IP
OTP send: 3 attempts/10 minutes/mobile
Payment initiate: 10 attempts/hour/user
Admin writes: stricter audit + rate limit
```

### 71. Advanced Design Discussion: Testing the Two-Step Payment

Test cases:

1. Initiate payment with valid method.
2. Initiate payment with invalid method.
3. Initiate duplicate payment for same recharge.
4. Verify with correct OTP.
5. Verify with wrong OTP.
6. Verify after OTP expiry.
7. Verify already successful payment.
8. RabbitMQ failure during OTP publish.
9. Revenue count after success.
10. Query by transaction ID.

Expected assertions:

- OTP is generated.
- Payment starts pending.
- OTP expiry is set.
- Success clears OTP.
- Expired OTP sets failed.
- Duplicate payment rejected.

### 72. Advanced Design Discussion: Testing Recharge

Test cases:

1. Initiate recharge with valid plan.
2. Initiate recharge with invalid plan.
3. Operator service failure fallback.
4. Cancel pending recharge.
5. Cancel successful recharge should fail.
6. Update status to success.
7. Invalid status rejected.
8. History pagination works.
9. Cacheable history behavior.
10. Revenue counts success only.

Expected assertions:

- Plan details copied correctly.
- Status starts pending.
- Repository save called.
- Cache evicted on writes.
- Notification failure does not break recharge creation.

### 73. Advanced Design Discussion: Testing User Service

Test cases:

1. Register unique user.
2. Duplicate email rejected.
3. Login valid user.
4. Login wrong password.
5. Disabled user login rejected.
6. First admin creation.
7. Second first-admin attempt rejected.
8. Register admin.
9. Update profile.
10. Update password.
11. Forgot/reset password.
12. Get all users paginated.
13. Toggle user status.
14. Search users by email.

Expected assertions:

- Password encoded.
- JWT generated.
- Roles assigned correctly.
- Validation errors handled.

### 74. Advanced Design Discussion: Testing Operator Service

Test cases:

1. Add operator.
2. Duplicate operator rejected.
3. Update operator.
4. Deactivate operator.
5. Activate operator.
6. Hard delete operator.
7. Add plan.
8. Update plan.
9. Delete plan.
10. Search active operators.
11. Admin search includes inactive.
12. Count active operators.

Expected assertions:

- Active flag works.
- Plan belongs to operator.
- Public endpoints return active data.
- Admin endpoints see full data.

### 75. Advanced Design Discussion: Testing Notification Service

Test cases:

1. Send SMS notification.
2. Send email notification.
3. Get notification by ID.
4. Get by user.
5. Get by mobile.
6. Filter by type.
7. Get unread notifications.
8. Count unread notifications.
9. Mark notification read.
10. Delete notification.
11. Clear user notifications.
12. Count total notifications.

Expected assertions:

- Notification saved.
- Status set correctly.
- Read status changes.
- Empty lists handled gracefully.

### 76. Complete Demo Script

Use this script during an interview or evaluation.

#### Part 1: Start the System

```powershell
cd C:\Users\eswar\Documents\omnicharge
docker-compose up --build
```

Say:

> This starts all infrastructure, backend services, and frontend through Docker Compose.

#### Part 2: Show Infrastructure

Open:

- Eureka: `http://localhost:8761`
- Gateway Swagger: `http://localhost:8080/swagger-ui.html`
- RabbitMQ: `http://localhost:15672`
- Zipkin: `http://localhost:9411`
- Frontend: `http://localhost:5173`

Say:

> Eureka proves services are registered. Swagger proves APIs are available. RabbitMQ proves async messaging is available. Zipkin supports tracing.

#### Part 3: Bootstrap Admin

Call first admin endpoint.

Say:

> The first admin endpoint exists because a fresh system has no admin yet. After first admin is created, admin-only operations become possible.

#### Part 4: Add Catalogue

Add operator and plan.

Say:

> Operator service owns the catalogue. Recharge service will later validate selected plans through this service.

#### Part 5: Register/Login User

Register user and save token.

Say:

> User service owns identity and issues JWT tokens. Other services validate tokens without storing passwords.

#### Part 6: Initiate Recharge

Create pending recharge.

Say:

> Recharge starts pending. It is not successful until payment OTP verification completes.

#### Part 7: Initiate Payment

Create payment and OTP.

Say:

> Payment service generates a secure OTP, stores expiry, and publishes a notification event through RabbitMQ.

#### Part 8: Verify OTP

Read OTP from notification logs/email and submit.

Say:

> OTP verification changes payment to success and clears OTP so it cannot be reused.

#### Part 9: Show Database Records

Run database queries.

Say:

> Each service stores its own data in its own database, following database-per-service.

#### Part 10: Explain Improvements

Say:

> For production, I would add idempotency keys, outbox pattern, DLQ, real payment provider, refresh tokens, migrations, monitoring, and Kubernetes deployment.

### 77. Microservice Boundary Defense

If asked why there are separate services, answer like this:

User service changes when authentication, profile, roles, or password flows change. Operator service changes when catalogue rules change. Recharge service changes when order/recharge lifecycle changes. Payment service changes when transaction rules change. Notification service changes when delivery channels change. These are different reasons to change, so they are separate services.

This follows the Single Responsibility Principle at service level.

### 78. Common Evaluation Mistakes and Fixes

| Mistake | Symptom | Fix |
|---|---|---|
| Docker Desktop not running | Docker commands fail | Start Docker Desktop |
| Ports occupied | Container fails to bind | Free port or change mapping |
| Services not ready | Gateway returns errors | Wait for Eureka registration |
| Missing token | 401/403 | Add Authorization header |
| Normal user using admin endpoint | 403 | Use admin token |
| Invalid plan ID | Recharge fails | Create/list plans first |
| Payment verify before initiate | Payment not found | Call payment initiate first |
| OTP expired | Verify fails | Initiate payment again |
| RabbitMQ not ready | OTP notification missing | Wait/retry and check logs |
| Direct service URL confusion | Gateway behavior bypassed | Use `localhost:8080` |

### 79. Clean Architecture Mapping

Although this is not a strict Clean Architecture implementation, it follows similar separation:

| Clean Architecture Idea | OmniCharge Equivalent |
|---|---|
| Interface adapters | Controllers and DTOs |
| Use cases | Service classes |
| Entities | JPA entity classes |
| Gateways | Repositories and Feign clients |
| Frameworks/drivers | Spring Boot, PostgreSQL, RabbitMQ, Redis |

### 80. What Makes This Project Industry-Standard

It demonstrates:

- Distributed service boundaries.
- Gateway routing.
- Service registry.
- Centralized configuration.
- Database ownership.
- JWT authentication.
- Role authorization.
- DTO validation.
- Global exception handling.
- Async messaging.
- Cache management.
- Circuit breaker fallback.
- Docker orchestration.
- Frontend integration.
- API documentation.
- Unit testing approach.
- CI/CD and quality documentation.
- Production improvement roadmap.

### 81. What Makes This Project Interview-Ready

An interviewer can ask about:

- Why microservices?
- How do services communicate?
- Why RabbitMQ?
- Why Redis?
- Why Eureka?
- How does JWT work?
- How does OTP work?
- What happens on failure?
- How do you test it?
- How do you deploy it?
- How do you improve it?

This README now contains prepared answers for all of those questions.

### 82. Technical Vocabulary to Use in Interview

Use these words naturally:

- Service boundary.
- Domain ownership.
- Database per service.
- Stateless authentication.
- Role-based access control.
- Synchronous communication.
- Asynchronous messaging.
- Event-driven notification.
- Circuit breaker.
- Cache eviction.
- Distributed tracing.
- DTO validation.
- Global exception handling.
- Idempotency.
- Eventual consistency.
- Outbox pattern.
- Dead-letter queue.
- CI/CD quality gate.
- Observability.

### 83. One-Minute Architecture Defense

OmniCharge uses API Gateway as the edge layer so clients have one backend URL. Eureka handles service registration and discovery. Config Server centralizes configuration. Business logic is split into user, operator, recharge, payment, and notification services. Each service owns its own database to avoid tight coupling. Recharge service uses Feign to validate plans from operator service. Payment service uses SecureRandom OTP verification to complete transactions. RabbitMQ decouples notifications from payment and recharge. Redis caches read-heavy data. Zipkin helps trace distributed requests. Docker Compose makes the full system reproducible locally.

### 84. Two-Minute Payment Defense

The payment flow is two-step because creating a payment request should not automatically mean the transaction is complete. First, the user initiates payment with recharge ID, amount, mobile number, and method. Payment service checks duplicate payment, creates a transaction ID, validates method, generates a SecureRandom OTP, stores OTP expiry for five minutes, saves payment as pending, and publishes an OTP notification event. Second, the user verifies OTP. Payment service checks that the payment exists, is pending, OTP is not expired, and OTP matches. Then it sets status to success, clears OTP fields, saves, and publishes success notification. This gives security, auditability, and clear failure states.

### 85. Two-Minute Microservices Defense

I separated the system by business capability. User service owns identity. Operator service owns catalogue. Recharge service owns recharge lifecycle. Payment service owns transactions and OTP. Notification service owns delivery and notification history. This separation means each service has one reason to change and owns its database. Communication is explicit: synchronous Feign calls when immediate data is required, and asynchronous RabbitMQ events for background side effects. This design improves maintainability and demonstrates real microservice patterns.

### 86. Two-Minute Testing Defense

The project focuses on service-layer unit tests using JUnit 5 and Mockito. This is the best first layer because most business rules live in service classes. Tests cover happy paths, validation failures, duplicate checks, invalid status/method handling, OTP expiry, repository interactions, and notification failure resilience. For production, I would add controller tests, integration tests with Testcontainers for PostgreSQL/RabbitMQ/Redis, contract tests for Feign APIs, and end-to-end tests through the frontend or Postman.

### 87. Two-Minute Production Improvement Defense

The project already demonstrates production patterns, but before real production I would add idempotency keys for payments, outbox pattern for reliable event publishing, DLQ for failed notifications, Flyway migrations, real payment gateway integration, real SMS/email provider, short-lived access tokens with refresh tokens, secret management, centralized logs, Prometheus/Grafana monitoring, image vulnerability scanning, Kubernetes deployment, and reconciliation jobs for stuck pending records.

### 88. Marks-Oriented Feature Checklist

| Evaluation Area | Evidence in Project |
|---|---|
| Microservices | Separate Spring Boot services |
| API Gateway | `api-gateway`, port `8080` |
| Service Discovery | `discovery-server`, Eureka dashboard |
| Config Management | `config-server` |
| Database | PostgreSQL with multiple service DBs |
| Authentication | JWT login flow |
| Authorization | User/admin roles |
| Cache | Redis integration |
| Messaging | RabbitMQ notification events |
| Frontend | React/Vite app |
| Docker | Dockerfiles and Compose |
| API Docs | Swagger/OpenAPI |
| Testing | JUnit/Mockito strategy and test artifacts |

| Fault Tolerance | Circuit breaker and fallback |
| Observability | Logs, Eureka, RabbitMQ UI, Zipkin |

### 89. Final Interview Closing Statement

OmniCharge is not just a CRUD application. It demonstrates a complete distributed workflow with identity, catalogue, order/recharge lifecycle, payment confirmation, asynchronous notification, caching, service discovery, centralized configuration, and container orchestration. The strongest part of the project is that the main business flow crosses multiple services in a realistic way, which gives me clear points to explain microservices, security, messaging, testing, and production readiness.

---

## Evaluation and Interview Notes

This section is included so the README can be used as the main evaluation document.

### How to Explain the Project in One Minute

OmniCharge is a Spring Boot microservices platform for mobile recharge and utility payment workflows. It uses an API Gateway as the single entry point, Eureka for service discovery, Config Server for centralized configuration, PostgreSQL databases owned by each service, Redis for caching, RabbitMQ for asynchronous notifications, and Zipkin for tracing. The main business flow is recharge initiation followed by two-step OTP payment verification. The system demonstrates authentication, authorization, inter-service communication, async messaging, fault tolerance, testing, and Dockerized deployment.

### Complete Payment Flow Explanation

1. User logs in and receives a JWT.
2. User browses operators and plans.
3. User initiates a recharge with mobile number, plan ID, and payment method.
4. Recharge service validates the plan through operator service.
5. Recharge service stores a `PENDING` recharge.
6. User initiates payment for that recharge.
7. Payment service creates a `PENDING` payment.
8. Payment service generates a secure OTP and expiry time.
9. Payment service publishes an OTP notification event to RabbitMQ.
10. Notification service consumes the event and prints the OTP in logs.
11. User submits the OTP through `/api/payments/verify-otp`.
12. Payment service checks payment status, OTP expiry, and OTP match.
13. Payment status becomes `SUCCESS`.
14. Success notification is published and consumed.

### Why the Project Uses RabbitMQ

RabbitMQ prevents payment processing from waiting on notification delivery. If the notification service is slow or temporarily unavailable, payment can still complete. This is a common real-world backend design for non-blocking side effects.

### Why the Project Uses Redis

Redis improves read performance for data that is requested repeatedly. It is especially useful for plan/operator data and history lookups where repeated database reads would be slower.

### Why the Project Uses Eureka

In Docker and cloud environments, service locations can change. Eureka lets services register themselves and discover each other by service name instead of hardcoded host and port.

### Why the Project Uses Config Server

Config Server keeps configuration centralized. This is cleaner than copying the same configuration values into every service.

### Why the Project Uses JWT

JWT allows stateless authentication. After login, the token contains enough signed identity data for services to verify the user without asking the user service or database on every request.

### Why the Project Uses Database per Service

Each microservice owns its data and schema. This keeps services independent and prevents direct table-level coupling between services.

### Common Demo Order

1. Start Docker Desktop.
2. Run `docker-compose up --build`.
3. Open Eureka and show registered services.
4. Open gateway Swagger.
5. Register first admin.
6. Register normal user.
7. Add operators and plans as admin.
8. Browse plans as user.
9. Initiate recharge.
10. Initiate payment.
11. Read OTP from notification logs.
12. Verify OTP.
13. Show payment/recharge/notification records.
14. Show RabbitMQ UI and Zipkin if needed.

### Important URLs for Demo

| Tool | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Gateway Swagger | http://localhost:8080/swagger-ui.html |
| Eureka | http://localhost:8761 |
| RabbitMQ | http://localhost:15672 |
| Zipkin | http://localhost:9411 |


### Evaluation Checklist

- Docker Compose starts the full stack.
- Services register in Eureka.
- Gateway routes API requests.
- Admin and user registration work.
- JWT-protected endpoints require tokens.
- Operators and plans can be created.
- Recharge can be initiated.
- Payment OTP appears in notification logs.
- OTP verification completes payment.
- Notification history can be viewed.
- PostgreSQL contains records in service-specific databases.
- Redis and RabbitMQ are part of the architecture.
- Unit testing strategy is documented.
- Evaluation notes and diagrams are documented.

---

## Final Notes

OmniCharge is useful for learning and demonstrating:

- Microservices architecture
- Spring Cloud patterns
- JWT security
- API Gateway routing
- Service discovery
- Asynchronous messaging
- Redis caching
- OTP-based payment flow
- Dockerized local deployment
- Unit testing and CI/CD concepts

For the best testing experience, start the project with Docker Compose, use the frontend at `http://localhost:5173`, and use gateway Swagger at `http://localhost:8080/swagger-ui.html` for direct API testing.
