# CarePlus Hospital Management System

A full-stack **Hospital Management System** built with **Express.js** and **React.js** using clean, fundamental web development principles. The application separates patient services (bill payments and no-login emergency priority care) from administrative operations (home page announcements, billing, and reception fee clearance), featuring solid-color **Light Mode (Sky Blue & White)** and **Dark Mode (Navy Blue & White)** themes.

**Author / Developer:** **Parul Nakhate** ([LinkedIn](https://www.linkedin.com/in/parul-nakhate-a70213323/))

---

## Key Features

### 1. Patient Section
- **Login / Register & Logout (Bill Payments):** Patients can create an account or log in to view itemized hospital bills and complete payments.
- **Emergency Care (No Login Required):** Designed for rapid treatment — emergency patients submit their details without creating an account or logging in, immediately receiving a Priority Token (`EMG-XXXX`) with instructions to pay the emergency fee at the Reception Desk.
- **Privacy-First Design:** No user profile photos or avatars are collected or stored.

### 2. Admin Portal
- **Role-Protected Access:** Dedicated administrator login (`admin` / `admin@369`).
- **Home Page Content Management:** Two independent sections on the Home Page — **Positive Messages** and **Hospital Notices** — where the admin can publish and remove updates in real time.
- **Billing & Emergency Management:** Create bills for registered patients, monitor payment statuses (`PAID` / `UNPAID`), and mark emergency reception fees as `Paid at Reception`.

### 3. UI & Accessibility
- **Responsive Navigation & Footer:** Dedicated navbar for Home, Emergency, Patient Login/Logout, Admin Portal, and Theme Toggle.
- **Solid-Color Theme System:** Instant switching between **Sky Blue & White** (Light Mode) and **Navy Blue & White** (Dark Mode) persisted in `localStorage` — built strictly with solid colors and zero gradients.

---

## Tech Stack & Libraries

### Backend (`/server`)
| Library | Version | Purpose |
| :--- | :--- | :--- |
| `express` | `^4.21.2` | RESTful API routing and HTTP middleware |
| `bcrypt` | `^5.1.1` | Password hashing using **10 salt rounds** (`bcrypt.hash` / `bcrypt.compare`) |
| `jsonwebtoken` | `^9.0.2` | Stateless JWT authentication & role-based access control |
| `cors` | `^2.8.5` | Cross-Origin Resource Sharing configuration |
| Node.js `fs` & `path` | Built-in | Lightweight JSON file persistence (`server/data/store.json`) |

### Frontend (`/client`)
| Library | Version | Purpose |
| :--- | :--- | :--- |
| `react` | `^18.3.1` | Component-based UI with `useState` and `useEffect` hooks |
| `react-dom` | `^18.3.1` | DOM rendering |
| `vite` | `^5.4.11` | Fast development server, API proxy (`/api` -> `localhost:5000`), and production bundler |
| `@vitejs/plugin-react` | `^4.3.4` | React Fast Refresh and JSX transformation |

---

## Folder Structure

```text
hospital-management-system/
├── README.md
├── server/
│   ├── package.json
│   ├── index.js                  # Express app, middleware, auth, and REST endpoints
│   └── data/
│       └── store.json            # Auto-initialized JSON datastore (users, messages, notices, bills, emergencies)
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js            # Vite config with /api proxy to Express backend
    └── src/
        ├── main.jsx              # React entry point
        ├── App.jsx               # Root state (navigation, auth session, light/dark theme)
        ├── api.js                # Reusable fetch wrapper with Bearer token handling
        ├── index.css             # CSS custom properties for Light (Sky Blue) & Dark (Navy) themes
        └── components/
            ├── Navbar.jsx        # Navigation bar and theme toggle button
            ├── Footer.jsx        # Hospital footer with emergency desk notice
            ├── HomePage.jsx      # Hero banner + Positive Messages & Notices sections
            ├── EmergencyPage.jsx # No-login emergency token generator
            ├── PatientBillsPage.jsx # Patient auth + bill payment table
            └── AdminPortalPage.jsx  # Admin dashboard (messages, notices, bills, emergencies)
```

---

## Coding Fundamentals & Architecture Highlights

1. **Separation of Concerns:** Clear division between the Express REST API (`server/`), reusable API client (`client/src/api.js`), presentational/page components (`client/src/components/`), and theme styling (`client/src/index.css`).
2. **Security Best Practices:**
   - Passwords are never stored in plain text; all user passwords (including the seeded admin account) are hashed with `bcrypt` at **10 rounds**.
   - Protected routes use `authenticateToken` (JWT verification) and `requireAdmin` (role authorization) middleware.
   - Admin overview queries explicitly strip `passwordHash` before returning patient lists.
3. **Predictable State Management:** Uses core React hooks (`useState`, `useEffect`) and `localStorage` persistence for authentication tokens and theme preferences without unnecessary external state libraries.
4. **CSS Custom Properties:** Theme switching is handled cleanly via `[data-theme='light']` and `[data-theme='dark']` CSS variables, ensuring consistent solid-color contrast across all components.

---

## API Endpoints Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/home` | Public | Fetch positive messages and hospital notices |
| `POST` | `/api/emergency` | Public | Generate emergency priority token (`EMG-XXXX`) |
| `POST` | `/api/auth/register` | Public | Register a new patient account (`bcrypt` 10 rounds) |
| `POST` | `/api/auth/login` | Public | Login for patients and admin; returns JWT |
| `GET` | `/api/bills/my` | Patient | Fetch logged-in patient's bills |
| `POST` | `/api/bills/:id/pay` | Patient | Pay an unpaid patient bill |
| `GET` | `/api/admin/overview` | Admin | View all patients, bills, and emergency requests |
| `POST` / `DELETE` | `/api/admin/messages` | Admin | Add or delete home page positive messages |
| `POST` / `DELETE` | `/api/admin/notices` | Admin | Add or delete home page notices |
| `POST` | `/api/admin/bills` | Admin | Issue a new bill to a patient |
| `PATCH` | `/api/admin/emergencies/:id/pay` | Admin | Mark emergency reception fee as paid |

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended) and npm

### 1. Start the Backend Server
```bash
cd server
npm install
npm start
```
The Express server runs on `http://localhost:5000`.

### 2. Start the Frontend Client
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Demo Credentials
- **Admin Portal:** Username `admin` | Password `admin@369`
- **Patient Login:** Username `patient1` | Password `patient123` (or register a new patient account)
