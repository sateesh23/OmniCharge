# OmniCharge Frontend — AI Build Prompt

> **Copy this entire file and paste it to any AI coding assistant (Claude, GPT, Cursor, etc.) to build the complete frontend.**

---

## OBJECTIVE

Build a **production-quality React frontend** for OmniCharge — a mobile recharge & utility payment platform with 5 Spring Boot microservices. The frontend must connect to **all 69 REST API endpoints** via API Gateway at `http://localhost:8080`. Use the existing Vite + React 19 + Redux Toolkit project at `frontend/`.

---

## TECH STACK (Already Installed)

- **React 19** + **Vite 8** + **React Router 7**
- **Redux Toolkit** + **react-redux**
- **Axios** (API calls)
- **@react-oauth/google** (Google Sign-In)
- Google OAuth Client ID: `148098040208-ukbsu4dqosi21tkhrk55ssd1eqrd2eiu.apps.googleusercontent.com`

---

## DESIGN REQUIREMENTS

- **Light theme** — background: `#F5F3FF` (light lavender), cards: white
- **NOT dark theme** — the current CSS is dark, must be fully replaced
- **Primary color**: Indigo `#6366F1`
- **Fonts**: Space Grotesk (body) + Syne (brand) — already imported
- **Premium fintech aesthetics**: glassmorphism navbar, gradient accents, smooth animations, hover effects
- **Responsive**: mobile-friendly
- **Landing page**: public hero page with Login/Sign Up buttons at top-right. No login redirect on `/`.

---

## ALL 69 API ENDPOINTS

All requests go through API Gateway at `http://localhost:8080`. JWT token sent as `Authorization: Bearer <token>` header. All responses follow: `{ success: boolean, message: string, data: T }`.

### Auth Service — `/api/auth` (18 endpoints)

```
POST   /api/auth/register              — { fullName, email, password, mobileNumber }
POST   /api/auth/register-first-admin  — Same body (only works if no admin exists)
POST   /api/auth/register-admin        — Same body (requires ADMIN JWT)
POST   /api/auth/login                 — { email, password }
POST   /api/auth/google-login          — { email, name }
POST   /api/auth/otp/send              — { mobileNumber }
POST   /api/auth/otp/verify            — { mobileNumber, otp }
GET    /api/auth/profile               — (JWT required)
PUT    /api/auth/update-profile        — { fullName, mobileNumber } (JWT required)
POST   /api/auth/forgot-password       — { email }
POST   /api/auth/reset-password        — { email, newPassword, confirmPassword }
PUT    /api/auth/update-password        — { currentPassword, newPassword } (JWT required)
GET    /api/auth/users                 — ?page=0&size=10&sortBy=id&dir=asc (ADMIN)
GET    /api/auth/users/{id}            — (ADMIN)
DELETE /api/auth/users/{id}            — (ADMIN)
PUT    /api/auth/users/{id}/toggle-status — (ADMIN)
GET    /api/auth/users/count           — (ADMIN)
GET    /api/auth/users/search          — ?email=keyword&page=0&size=10 (ADMIN)
```

**Auth Response**: `{ token, tokenType, userId, email, fullName, role, message }`
**Profile Response**: `{ id, fullName, email, mobileNumber, role, enabled, createdAt }`
**Roles**: `ROLE_USER`, `ROLE_ADMIN`

### Operator Service — `/api/operators` (15 endpoints)

```
GET    /api/operators                  — ?page=0&size=10&sortBy=id&dir=asc
GET    /api/operators/{id}
GET    /api/operators/{id}/plans       — ?page=0&size=10&sortBy=id&dir=asc
GET    /api/operators/plans/{planId}
GET    /api/operators/plans            — ?page=0&size=10 (all plans)
POST   /api/operators/add              — { name, code } (ADMIN)
POST   /api/operators/{id}/plans/add   — { planName, price, validityDays, description } (ADMIN)
PUT    /api/operators/{id}/update      — { name, code } (ADMIN)
PUT    /api/operators/plans/{planId}/update — { planName, price, validityDays, description } (ADMIN)
PUT    /api/operators/{id}/activate    — (ADMIN)
DELETE /api/operators/{id}/deactivate  — (ADMIN, soft delete)
DELETE /api/operators/{id}/delete      — (ADMIN, permanent)
DELETE /api/operators/plans/{planId}/delete — (ADMIN)
GET    /api/operators/search           — ?name=keyword&page=0&size=10
GET    /api/operators/count
```

**Operator Response**: `{ id, name, code, active }`
**Plan Response**: `{ id, operatorId, operatorName, planName, price, validityDays, description }`

### Recharge Service — `/api/recharges` (13 endpoints)

```
POST   /api/recharges/initiate         — { userId, mobileNumber, planId, paymentMethod }
GET    /api/recharges/{id}
GET    /api/recharges/user/{userId}    — ?page=0&size=10&sortBy=rechargeDate&dir=desc
GET    /api/recharges/mobile/{mobile}  — ?page=0&size=10
PUT    /api/recharges/{id}/cancel
PUT    /api/recharges/{id}/status      — ?status=SUCCESS (internal)
GET    /api/recharges/status/{status}  — ?page=0&size=10 (PENDING/SUCCESS/FAILED/CANCELLED)
GET    /api/recharges/operator/{name}  — ?page=0&size=10
GET    /api/recharges/recent           — (top 10)
GET    /api/recharges                  — ?page=0&size=10 (ADMIN, all)
DELETE /api/recharges/{id}             — (ADMIN)
GET    /api/recharges/count
GET    /api/recharges/revenue          — (ADMIN)
```

**Recharge Request**: `{ userId, mobileNumber, planId, paymentMethod }`
**Recharge Response**: `{ id, userId, mobileNumber, operatorName, planName, amount, validityDays, paymentMethod, status, rechargeDate }`
**Revenue Response**: `{ totalRecharges, totalRevenue, successCount, failedCount, pendingCount }`
**Payment methods**: `UPI`, `CREDIT_CARD`, `DEBIT_CARD`, `WALLET`

### Payment Service — `/api/payments` (12 endpoints)

```
POST   /api/payments/initiate          — { userId, rechargeId, amount, mobileNumber, paymentMethod }
POST   /api/payments/verify-otp        — { paymentId, otp }
GET    /api/payments/{id}
GET    /api/payments/user/{userId}     — ?page=0&size=10&sortBy=createdAt&dir=desc
GET    /api/payments/transaction/{txnId}
GET    /api/payments/recharge/{rechargeId}
GET    /api/payments/status/{status}   — ?page=0&size=10 (PENDING/SUCCESS/FAILED)
GET    /api/payments/method/{method}   — ?page=0&size=10 (UPI/CREDIT_CARD/etc)
GET    /api/payments                   — ?page=0&size=10 (ADMIN)
DELETE /api/payments/{id}              — (ADMIN)
GET    /api/payments/count
GET    /api/payments/revenue           — (ADMIN)
```

**OTP Response (from initiate)**: `{ paymentId, transactionId, message, otpSentTo }`
**Payment Response**: `{ id, transactionId, userId, rechargeId, amount, mobileNumber, status, paymentMethod, createdAt, updatedAt }`

### Notification Service — `/api/notifications` (11 endpoints)

```
POST   /api/notifications/send         — { userId, mobileNumber, message, type }
GET    /api/notifications/{id}
GET    /api/notifications/user/{userId}
GET    /api/notifications/mobile/{mobile}
GET    /api/notifications/type/{type}  — (SMS/EMAIL/PUSH)
GET    /api/notifications/unread/user/{userId}
GET    /api/notifications/unread/count/{userId}
PUT    /api/notifications/{id}/mark-read
DELETE /api/notifications/{id}
DELETE /api/notifications/user/{userId}/clear
GET    /api/notifications              — (ADMIN, all)
GET    /api/notifications/count
```

**Notification Response**: `{ id, userId, mobileNumber, message, type, status, readStatus, sentAt }`

---

## RECHARGE + PAYMENT FLOW (Critical)

This is the core user flow:
1. User selects operator → plan → enters mobile number → picks payment method
2. Frontend calls `POST /api/recharges/initiate` → gets `rechargeId` (status: PENDING)
3. Frontend calls `POST /api/payments/initiate` with `{ userId, rechargeId, amount, mobileNumber, paymentMethod }` → gets `{ paymentId, transactionId, otpSentTo }` — **real OTP is emailed to user's registered email**
4. User enters OTP in modal → Frontend calls `POST /api/payments/verify-otp` with `{ paymentId, otp }`
5. On success → recharge status auto-updates to SUCCESS → confirmation email sent to user
6. Show success screen with transaction ID

---

## PAGES TO BUILD

### Public (no auth)
- **`/`** — Landing page: Hero section, feature cards, CTA
- **`/login`** — Email login + Google Sign-In button + OTP login tab
- **`/register`** — Email register + Google Sign-Up
- **`/forgot-password`** — Enter email
- **`/reset-password`** — Enter email + new password + confirm

### User (requires JWT, role=ROLE_USER)
- **`/dashboard`** — Quick stats, recent recharges (GET /recharges/recent), quick recharge button
- **`/browse-plans`** — Browse operators → see plans → initiate recharge
- **`/recharge`** — Full recharge flow with OTP modal
- **`/history`** — Recharge history + payment history with filters (status, operator, mobile)
- **`/profile`** — View/edit profile, change password
- **`/notifications`** — Notification list with mark-read, clear all

### Admin (requires JWT, role=ROLE_ADMIN)
- **`/admin`** — Dashboard with sidebar navigation
- **`/admin/overview`** — Stats cards: user count, operator count, recharge count, payment count, revenue
- **`/admin/users`** — Users table: search, paginate, toggle status, delete, view details
- **`/admin/operators`** — Operators: add, edit, activate, deactivate, delete
- **`/admin/plans`** — Plans: add to operator, edit price/validity, delete
- **`/admin/recharges`** — All recharges: filter by status/operator, delete
- **`/admin/payments`** — All payments: filter by status/method, revenue stats, delete

---

## FILE STRUCTURE

```
frontend/src/
├── main.jsx                    # Wrap App in GoogleOAuthProvider
├── App.jsx                     # All routes with ProtectedRoute/AdminRoute
├── index.css                   # LIGHT THEME design system
├── services/
│   ├── api.js                  # Axios instance, baseURL=http://localhost:8080, JWT interceptor
│   ├── authService.js          # All 18 /api/auth/* functions
│   ├── operatorService.js      # All 15 /api/operators/* functions
│   ├── rechargeService.js      # All 13 /api/recharges/* functions
│   ├── paymentService.js       # All 12 /api/payments/* functions
│   └── notificationService.js  # All 11 /api/notifications/* functions
├── redux/
│   ├── store.js
│   └── slices/
│       ├── authSlice.js
│       ├── operatorSlice.js
│       ├── rechargeSlice.js
│       ├── paymentSlice.js
│       ├── notificationSlice.js
│       └── dashboardSlice.js
├── components/
│   ├── layout/Navbar.jsx       # Light glass navbar + notification bell with unread count
│   ├── common/ProtectedRoute.jsx
│   ├── common/AdminRoute.jsx
│   └── payment/OtpModal.jsx    # 6-digit OTP input boxes with timer
├── pages/
│   ├── LandingPage.jsx
│   ├── Login.jsx               # Tabs: Email | Google | OTP
│   ├── Register.jsx
│   ├── ForgotPassword.jsx
│   ├── ResetPassword.jsx
│   ├── Dashboard.jsx           # User dashboard
│   ├── BrowsePlans.jsx
│   ├── RechargePage.jsx
│   ├── MyHistory.jsx
│   ├── UserProfile.jsx
│   ├── NotificationsPage.jsx
│   ├── AdminDashboard.jsx      # Sidebar + outlet
│   └── admin/
│       ├── AdminOverview.jsx
│       ├── AdminUsers.jsx
│       ├── AdminOperators.jsx
│       ├── AdminPlans.jsx
│       ├── AdminRecharges.jsx
│       └── AdminPayments.jsx
```

---

## GOOGLE SIGN-IN SETUP

```jsx
// main.jsx
import { GoogleOAuthProvider } from '@react-oauth/google';

<GoogleOAuthProvider clientId="148098040208-ukbsu4dqosi21tkhrk55ssd1eqrd2eiu.apps.googleusercontent.com">
  <Provider store={store}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Provider>
</GoogleOAuthProvider>
```

```jsx
// In Login.jsx / Register.jsx
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode'; // npm install jwt-decode

<GoogleLogin
  onSuccess={(credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential);
    dispatch(googleLoginUser({ email: decoded.email, name: decoded.name }));
  }}
  onError={() => console.log('Google Login Failed')}
/>
```

Backend endpoint: `POST /api/auth/google-login` with body `{ email, name }` — auto-registers if new user.

---

## AUTH STATE (Redux)

```js
// localStorage keys
token    → JWT string
user     → { userId, email, fullName, role }

// On login success, store both. On logout, clear both.
// Axios interceptor reads token from localStorage and adds Bearer header.
// 401 response → clear storage → redirect to /login
// 403 response → redirect to /dashboard
```

---

## CRITICAL RULES

1. **Every single one of the 69 endpoints** must have a corresponding frontend function and UI element
2. **Light theme only** — no dark backgrounds. Use `#F5F3FF` base, white cards, indigo accents
3. **Google Sign-In** must work on both Login and Register pages
4. **Real email OTP** — the backend sends real OTP to registered email during payment
5. **Admin sidebar** — not tabs. Proper sidebar with navigation links
6. **Pagination** — all list pages must support pagination (page, size params)
7. **Filters** — recharges by status/operator, payments by status/method, users by email search
8. **No placeholder images** — use CSS/SVG icons or emoji
9. **All forms** must show validation errors from backend
10. **Run `npm run dev`** after building to verify everything works

---

## SAMPLE DATA FOR TESTING

After building, the AI should help test:
1. Register admin: POST `/api/auth/register-first-admin` with `{ fullName: "Admin", email: "admin@gmail.com", password: "admin123", mobileNumber: "9999999999" }`
2. Login as admin and add operators: Jio, Airtel, Vi, BSNL
3. Add plans to each operator (₹149/28 days, ₹299/56 days, ₹499/84 days, etc.)
4. Register a regular user and test the full recharge flow
5. Verify OTP email arrives at user's registered email

---

## CONFIRMATION EMAIL FORMAT (Reference)

After successful payment, send a confirmation email like this (handled by backend notification service via RabbitMQ):

```
Subject: Recharge for [Operator] Mobile ([Mobile]) of ₹[Amount] is successful

Recharge For: [Mobile Number]        ₹[Amount]
Txn. ID     : [Transaction ID]
Txn. Status : Successful

Hi [User Name],
If you have not made this transaction, please contact us at support@omnicharge.com

Cheers!
Team OmniCharge
```

---

**END OF PROMPT — Start building from Step 1: index.css (light theme), then services, then pages.**
