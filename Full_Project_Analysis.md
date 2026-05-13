# 🌌 OmniCharge: The Complete "Start-to-End" Project Analysis

This document is a comprehensive inventory and analysis of every single directory and key file in the OmniCharge ecosystem. It explains what they are, why they exist, how they link, and how to modify them.

---

## 1. 📂 Infrastructure Services (The Foundation)

### A. `config-server/`
- **What**: A central storage for configuration files of all other microservices.
- **Why**: Instead of hardcoding passwords in every service, they are stored here.
- **Concepts**: **Externalized Configuration**.
- **Key Files**:
    - `application.yml`: Main config for the server itself.
    - `user-service-prod.yml` (and others): Custom settings for each service in production mode.
- **Link**: Every service calls this at Port 8888 during startup.
- **How to Modify**: To change a database password for all services, update it here.

### B. `discovery-server/`
- **What**: The "Phonebook" of the system (Netflix Eureka).
- **Why**: Microservices change IP addresses frequently in Docker. Eureka keeps track of who is where.
- **Concepts**: **Service Discovery**.
- **Link**: Services "Register" themselves here on Port 8761.
- **How to Modify**: Rarely needs modification unless you want to change the Eureka dashboard port.

### C. `api-gateway/`
- **What**: The single point of entry for the frontend.
- **Why**: Security (authentication check) and Routing (forwarding requests).
- **Concepts**: **Edge Service**, **Load Balancing**, **Rate Limiting**.
- **Key Files**:
    - `GatewayConfig.java`: Custom filters for JWT validation.
- **Link**: Frontend (5173) -> Gateway (8080) -> Internal Services.
- **How to Modify**: Add new routes in `application.yml` if you create a new microservice.

---

## 2. 📂 Business Services (The Core Logic)

*Every business service follows a **Layered Pattern**: Controller -> Service -> Repository.*

### A. `user-service/` (Auth & Users)
- **What**: Manages logins, profiles, and admin accounts.
- **Concepts**: **BCrypt** (Hashing), **JWT** (Tokenization), **AOP** (Audit Logging).
- **Key Files**:
    - `UserService.java`: The "brain" of user logic.
    - `User.java`: The database entity.
- **Link**: Used by every service that needs to verify "Who is this user?".
- **How to Modify**: To add a new user field (like `dateOfBirth`), update `User.java`, `UserDto.java`, and `UserService.java`.

### B. `operator-service/` (Telecom Catalog)
- **What**: Manages Jio/Airtel plans.
- **Concepts**: **Redis Caching**.
- **Link**: Called by `RechargeService` to validate plan prices.
- **How to Modify**: To add a new telecom operator, use the `POST /api/operators` endpoint or add it to the `init-db.sh` script.

### C. `recharge-service/` (Orders)
- **What**: Creates "Pending" recharge orders.
- **Concepts**: **Feign Client** (Sync call to Operator), **Circuit Breaker** (Resilience4j).
- **Link**: Links `OperatorService` (catalog) and `PaymentService` (transaction).
- **How to Modify**: To change the default status of a new recharge, update `initiateRecharge()` in `RechargeService.java`.

### D. `payment-service/` (The Cashier)
- **What**: Handles OTP generation and money verification.
- **Concepts**: **RabbitMQ Producer**, **SecureRandom**.
- **Link**: When payment is done, it triggers `NotificationService` via RabbitMQ.
- **How to Modify**: To change OTP length, update the `generateOtp()` logic.

### E. `notification-service/` (The Messenger)
- **What**: Consumes RabbitMQ messages and prints/sends SMS/Emails.
- **Concepts**: **RabbitMQ Consumer**, **Java Mail Sender**.
- **Link**: Listens to messages from `Payment` and `Recharge` services.
- **How to Modify**: To change the SMS template, update `NotificationConsumer.java`.

---

## 3. 📂 Frontend (The User Interface)

### `frontend/src/`
- **`components/`**: Small reusable UI parts (Buttons, Inputs).
- **`pages/`**: Full screens (Dashboard, Login).
- **`services/`**: Axios API calls (linking to Port 8080).
- **`redux/`**: Global state (User data, Theme).
- **`layouts/`**: Shared structures (Sidebar + Navbar).
- **Concepts**: **Functional Components**, **Hooks**, **Glassmorphism**.
- **How to Modify**: To change the UI "Feel", update `index.css`. To change a page layout, edit the `.jsx` file in `src/pages`.

---

## 4. 📂 Global Infrastructure Files

### `docker-compose.yml`
- **What**: The script that builds and runs all containers.
- **Why**: Allows starting the entire 12-container system with one command.
- **How to Modify**: To add more RAM to a service, update its `deploy: resources: limits:` section.

### `init-db.sh`
- **What**: Database initialization script.
- **Why**: Creates the 5 PostgreSQL databases (`userdb`, `paymentdb`, etc.) automatically.
- **How to Modify**: Add a new `CREATE DATABASE` command if you add a new microservice.

---

## 🔗 The "How & Why" of Linking

1.  **Why use Feign (Sync)?**: Used when we **need** data immediately (e.g., Recharge needs to know the price of a plan *now*).
2.  **Why use RabbitMQ (Async)?**: Used when we **don't need** to wait (e.g., User doesn't need to wait for an SMS to be sent to see their "Payment Success" screen).
3.  **Why use Eureka?**: To avoid hardcoding IP addresses like `192.168...`. We just use service names like `http://USER-SERVICE`.

---

## 🧠 Core Programming Concepts Applied Everywhere

-   **OOP**: Every service uses **Polymorphism** (Interfaces for repositories) and **Encapsulation** (Private fields with Getters/Setters).
-   **Java Streams**: Used in every service to filter and transform database results into DTOs efficiently.
-   **Exception Handling**: Every service has a `GlobalExceptionHandler` to prevent raw server errors from reaching the user.
-   **Security**: **JWT (Stateless Authentication)** is used throughout, so services don't need to share a session database.

---

## 🔍 Deep Dive into Key Files (File-by-File Analysis)

### 1. `user-service` Deep Dive
- **`User.java` (Entity)**:
    - *What*: Defines the users table schema.
    - *Link*: Linked to PostgreSQL via Hibernate.
    - *Concept*: **Object-Relational Mapping (ORM)**.
    - *Modify*: Add `@Column(unique=true)` to fields to add database constraints.
- **`JwtUtil.java` (Security)**:
    - *What*: Generates and parses JWT tokens.
    - *Link*: Used by `UserService` for logins.
    - *Concept*: **Stateless Authentication**.
    - *Modify*: Change `SECRET_KEY` or `EXPIRATION_TIME` here.

### 2. `api-gateway` Deep Dive
- **`application.yml`**:
    - *What*: Defines the routes and load balancer settings.
    - *Link*: Connects the outside world to internal services.
    - *Concept*: **Dynamic Routing**.
    - *Modify*: Add a new route under `spring.cloud.gateway.routes`.
- **`JwtAuthenticationFilter.java`**:
    - *What*: Intercepts every request and checks if the JWT is valid.
    - *Concept*: **Pre-Filter Pattern**.
    - *Modify*: Change which URLs are "Public" (bypassing the token check).

### 3. `operator-service` Deep Dive
- **`RedisConfig.java`**:
    - *What*: Configures the connection to the Redis container.
    - *Concept*: **In-Memory Caching**.
    - *Modify*: Change cache TTL (Time To Live) settings.
- **`OperatorService.java`**:
    - *Logic*: Uses `@Cacheable` to store plan results in Redis.
    - *Concept*: **Performance Optimization**.

### 4. `recharge-service` Deep Dive
- **`OperatorClient.java` (Feign)**:
    - *What*: An interface that "pretends" to be a controller for the Operator Service.
    - *Link*: Links `recharge-service` to `operator-service`.
    - *Concept*: **Declarative REST Client**.
- **`RechargeService.java`**:
    - *Logic*: Implements the 2-step process (Initiate -> Payment Verification).

### 5. `payment-service` Deep Dive
- **`PaymentService.java`**:
    - *Logic*: Generates the 6-digit OTP using `java.security.SecureRandom`.
    - *Concept*: **Cryptographic Randomness**.
    - *Modify*: Change the OTP generation range.
- **`RabbitMQConfig.java`**:
    - *What*: Defines the Exchanges and Queues for messaging.

### 6. `notification-service` Deep Dive
- **`NotificationConsumer.java`**:
    - *What*: Listens for messages on the queue.
    - *Logic*: When a message arrives, it triggers the JavaMailSender or console logger.
    - *Concept*: **Event-Driven Architecture**.

### 7. `frontend` Deep Dive
- **`App.jsx`**:
    - *What*: The "Master Map" of the frontend.
    - *Link*: Links URLs to Components.
    - *Concept*: **Declarative Routing**.
- **`api.js` (Service Layer)**:
    - *What*: Centralized Axios instance.
    - *Link*: The only file that knows the backend URL.
    - *Modify*: Add an API Interceptor to handle global 401 (Unauthorized) errors.
- **`themeSlice.js` (Redux)**:
    - *What*: Handles Dark/Light mode state.
    - *Concept*: **Atomic State Management**.

---

## 🛠️ Summary of "How to Change" Anything

-   **To change UI Colors**: `frontend/src/index.css`
-   **To change a Database Schema**: The `Entity.java` file in the relevant microservice.
-   **To change a Business Rule** (e.g. "Min recharge is $10"): The `Service.java` file.
-   **To change a Port**: The `application.yml` and `docker-compose.yml` files.
-   **To add a new Microservice**: 
    1. Create the folder and Spring Boot app.
    2. Add to `docker-compose.yml`.
    3. Register route in `api-gateway`.
    4. Add database in `init-db.sh`.

