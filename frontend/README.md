# 🚀 OmniCharge Frontend - Developer Documentation

This document provides an exhaustive, deep-dive explanation of the OmniCharge React frontend. It covers everything from the choice of technologies to the internal linking logic and OOPS concepts applied in a functional React environment.

---

## 🏗️ Architecture & Philosophy

The frontend is built as a **Single Page Application (SPA)** using **React** and **Vite**. Our architecture follows a **Feature-Based Layered Structure**, ensuring that UI logic, state management, and API communication are strictly separated.

### Why this architecture?
- **Scalability**: New pages and features can be added without bloating existing files.
- **Maintainability**: If an API endpoint changes, you only update one file in `services/`.
- **Performance**: Vite provides near-instant Hot Module Replacement (HMR).

---

## 📂 Directory Breakdown: What, Why, and Where?

### 1. `src/components` (The UI Atoms)
- **What**: Reusable UI elements like Buttons, Inputs, Cards, and Modals.
- **Why**: To avoid repeating CSS and logic. If you want to change the "Look" of every button in the app, you only change it here.
- **Where it links**: Used by almost every page in `src/pages`.

### 2. `src/services` (The Bridge to Backend)
- **What**: Dedicated Javascript files (`api.js`, `authService.js`, etc.) that handle Axios HTTP calls.
- **Why**: **Abstraction**. The UI components shouldn't know *how* to talk to the server; they just call a function and wait for data.
- **Where it links**: Connects the frontend to the **API Gateway (Port 8080)**.
- **How to change**: If you add a new microservice, create a new service file here.

### 3. `src/redux` (The Global Memory)
- **What**: Redux Toolkit slices (`authSlice.js`, `themeSlice.js`).
- **Why**: **Centralized State**. When a user logs in, their data needs to be available in the Navbar, Profile, and Checkout. Redux keeps this data in one "Store".
- **Concept (OOPS)**: Encapsulation. The state is private and can only be modified via "Reducers" (actions).

### 4. `src/pages` (The Views)
- **What**: Full screens like `Dashboard.jsx`, `Login.jsx`, `AdminOverview.jsx`.
- **Why**: Organizes the app into logical routes.
- **Where it links**: Defined in `App.jsx` using `react-router-dom`.

---

## 🧠 Implemented Concepts & OOPS logic

Even though React uses functional components, we apply **Object Oriented Principles** to keep code clean:

1.  **Encapsulation (State Management)**:
    -   *Implementation*: Redux slices encapsulate data and only expose specific actions to modify it.
    -   *Why*: Prevents random parts of the app from accidentally changing critical user data.

2.  **Abstraction (Service Layer)**:
    -   *Implementation*: The `services/` directory.
    -   *Why*: Hides complex Axios configurations and error handling logic from the UI components.

3.  **Separation of Concerns**:
    -   *Implementation*: Logic (Services), State (Redux), and View (Components) are in separate folders.
    -   *Why*: Makes debugging 10x faster. If a button doesn't look right, go to `components`. If data doesn't load, go to `services`.

4.  **Composition (Layouts)**:
    -   *Implementation*: `AdminLayout.jsx` and `UserLayout.jsx`.
    -   *Why*: Instead of repeating the Sidebar and Navbar on 10 different pages, we "wrap" the pages inside a Layout.

---

## 🔗 How things are Linked (The Data Flow)

1.  **User Action**: User clicks "Recharge" on a plan.
2.  **Component**: `BrowsePlans.jsx` catches the click and uses `useNavigate` to go to `/recharge/:planId`.
3.  **Redux**: The selected plan might be saved in the `rechargeSlice` for quick access.
4.  **Service**: When the user confirms, `rechargeService.initiate()` is called.
5.  **Backend**: Axios sends a POST request to `http://localhost:8080/api/recharges/initiate`.
6.  **Response**: The UI updates based on the success/fail message returned.

---

## 🛠️ How to Change the Code (Replacement Guide)

### To Change the Theme/Colors:
- **Location**: `src/index.css`.
- **Detail**: We use CSS Variables (`--primary`, `--bg-dark`). Update these values at the top of the file to change the entire app's color palette.

### To Update API URLs:
- **Location**: `src/services/api.js`.
- **Detail**: Change the `BASE_URL`. If you move your backend to a cloud server, this is the only place you need to update.

### To Add a New Page:
1.  Create a `.jsx` file in `src/pages`.
2.  Import it in `src/App.jsx`.
3.  Add a `<Route path="/your-path" element={<YourPage />} />` inside the `<Routes>` block.

### To Modify Redux State:
1.  Open the relevant slice in `src/redux/slices`.
2.  Add a new property to `initialState`.
3.  Add a new function to `reducers` to modify that property.

---

## 🎨 Design Aesthetic: Glassmorphism
The project uses a **Premium Dark Aesthetic** characterized by:
- **Backdrop Filters**: `blur(10px)` for that frosted glass effect.
- **Subtle Gradients**: Using HSL colors for depth.
- **Micro-animations**: CSS transitions on hover and active states for a "living" UI.

---

## 🚀 Running Locally
```bash
npm install
npm run dev
```
The app will be available at `http://localhost:5173`.
