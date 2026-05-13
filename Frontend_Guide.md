# OmniCharge: Frontend File-By-File & UI Mapping Guide

This guide breaks down the React frontend. If an interviewer asks, **"Show me the code for this specific screen or button"**, you will know exactly which file to open.

---

## 1. The Core Architecture (How it starts)

The React app starts rendering from these two files:

*   **`frontend/src/main.jsx`**: The very first file that runs. It takes your React code and injects it into the browser's HTML. It also wraps your entire app in the `<Provider store={store}>` so Redux (global state) is available everywhere.
*   **`frontend/src/App.jsx`**: The routing hub. If you open this file, you will see `<Routes>` and `<Route>`. This file tells the browser: "If the URL is `/login`, load the Login component. If it is `/dashboard`, load the Dashboard component."

---

## 2. Where is the UI? (Mapping Screens to Files)

All major screens are located in the **`frontend/src/pages/`** directory.

### A. The Login Screen (`pages/Login.jsx`)
*   **What it is:** The page where users enter their email and password.
*   **Where is the Login Button?** Scroll down to the `return()` block in `Login.jsx`. You will find a `<button type="submit">` that says "Login".
*   **How it works:** When clicked, it triggers the `handleSubmit` function at the top of the file. This function sends an Axios POST request to `http://localhost:8080/api/auth/login`. If successful, it gets a JWT token, saves it to `localStorage`, and calls `dispatch(setCredentials(...))` to update Redux.

### B. The Registration Screen (`pages/Register.jsx`)
*   **What it is:** The signup form.
*   **Where is the Register Button?** Inside the `return()` block, look for `<button type="submit">Sign Up</button>`.
*   **How it works:** Triggers `handleSubmit`, sends an Axios POST to `/api/auth/register`. Once the backend sends the OTP email, this file hides the form and shows an OTP input field instead.

### C. The Dashboard (`pages/Dashboard.jsx`)
*   **What it is:** The main screen the user sees after logging in. It shows their profile summary, quick links, and recent transactions.
*   **Where are the "Quick Action" buttons?** Inside the `return()` block, look for the grid containing elements like `<div className="quick-action-card" onClick={() => navigate('/recharge')}>`.

### D. The Recharge Screen (`pages/RechargePage.jsx`)
*   **What it is:** Where the user selects their operator (Jio/Airtel) and enters their phone number to see plans.
*   **Where is the "Proceed to Pay" button?** Look inside the `return()` block for a button that is usually attached to a specific plan card.
*   **How it works:** Clicking it opens the OTP modal (or triggers the payment flow directly) by calling a function like `handlePayment()`, which hits `/api/recharge/initiate`.

---

## 3. Reusable UI Elements (The `components/` directory)

Instead of rewriting the Navbar on every page, we put it in the components folder so it can be reused.

*   **`components/layout/Navbar.jsx`**: The top bar of your website.
    *   **Where is the Logout Button?** Inside `Navbar.jsx`, look for a `<button onClick={handleLogout}>Logout</button>`.
    *   **How it works:** The `handleLogout` function calls `dispatch(logout())` (which clears Redux) and removes the token from `localStorage`, then navigates the user back to `/login`.
*   **`components/layout/Footer.jsx`**: The dark footer at the bottom of the page containing copyright info and links.
*   **`components/payment/OtpModal.jsx`**: The glassmorphic popup that appears when a user needs to enter an OTP to verify their payment or signup.
    *   **Where is the Verify Button?** Inside the modal's `return()` block. Clicking it sends the typed numbers to the backend for verification.

---

## 4. State Management & API Connections

If an interviewer asks, **"How does the frontend remember that the user is logged in even when they change pages?"**, open these files:

*   **`frontend/src/redux/store.js`**: The central "database" for the frontend. It holds all the global variables.
*   **`frontend/src/redux/authSlice.js`**: This file manages the authentication state. It has functions like `setCredentials` (which saves the user info and JWT token into Redux when they log in) and `logout` (which deletes them).

**How do we attach the JWT token to every request?**
Look in your API service files or Axios interceptors (often located in `src/utils/axiosConfig.js` or directly inside the components). Before Axios makes a GET/POST request, it looks in `localStorage`, grabs the token, and adds it to the HTTP Headers: `Authorization: Bearer <TOKEN>`.

---

## Interview Cheat Sheet: "Show me the code for..."

*   **"Show me where the user logs in"** 👉 Open `pages/Login.jsx` and point to the `handleSubmit` function.
*   **"Show me how you protect the dashboard from guests"** 👉 Open `components/common/ProtectedRoute.jsx`. Show them how it checks if `token` exists in Redux. If it doesn't, it redirects to `/login`.
*   **"Show me the top navigation bar"** 👉 Open `components/layout/Navbar.jsx`.
*   **"Show me where the OTP popup is coded"** 👉 Open `components/payment/OtpModal.jsx`.
*   **"Show me where the React app starts"** 👉 Open `main.jsx` and `App.jsx`.
*   **"Show me how you manage global state"** 👉 Open `redux/authSlice.js`.
