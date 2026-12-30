# DispatchFlow — Logistics & Delivery Route Dispatch Console

A single-page last-mile logistics and route dispatch console built with React, TypeScript, Material UI (MUI), Redux Toolkit, Firebase Authentication, and the DummyJSON REST API.

## Tech Stack

- **Frontend & UI:** React 18, TypeScript, Vite, Material UI (`@mui/material`, `@mui/icons-material`)
- **State Management:** Redux Toolkit (`createEntityAdapter`, `createAsyncThunk`, `createSelector`) synced with `localStorage`
- **Authentication & RBAC:** Firebase Authentication (Email/Password) with role-based route protection (`react-router-dom` v6)
- **Drag & Drop:** `@dnd-kit/core` and `@dnd-kit/sortable`
- **Seed Data API:** DummyJSON REST API (`/users?limit=25` and `/carts?limit=20`)

---

## Test Accounts & Credentials

| Role | Route | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin (Dispatch Manager)** | `/admin` | `admin@dispatch.demo` | `Admin123!` |
| **Normal User (Delivery Driver)** | `/workspace` | `driver@dispatch.demo` | `Driver123!` |

One-click **Fill Admin credentials** and **Fill Driver credentials** buttons are available directly on `/login`.

---

## Local Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and populate your Firebase Web App credentials:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

#### `.env.example` Template

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id

VITE_ADMIN_EMAIL=admin@dispatch.demo
VITE_DRIVER_EMAIL=driver@dispatch.demo
```

In your Firebase Console:
1. Enable **Authentication → Sign-in method → Email/Password**.
2. Create the two test users listed above (or sign in once using the demo buttons—the app will automatically provision the demo accounts if they do not exist yet).
3. If `.env` is left blank, the app runs in local preview mode using the same demo credentials and route guards.

### 3. Start the development server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Available Scripts

```bash
npm run dev        # Start Vite dev server on http://localhost:5173
npm run typecheck  # Run TypeScript compiler check
npm run build      # Type-check and build production bundle to dist/
npm run preview    # Preview production build locally
```

---

## Application Architecture

### Strict 3-Route Structure

- **`/login`** — Firebase Email/Password authentication, input validation, error alerts, and one-click demo credential helpers. Redirects authenticated users to their role workspace.
- **`/workspace` (Delivery Driver)** — Live KPI cards (Assigned Stops, Completed Deliveries, Remaining COD), vertical drag-and-drop stop sequencing, expandable `MUI Collapse` parcel manifests, and `Delivered` / `Failed` execution actions with a required failure-reason dialog.
- **`/admin` (Dispatch Manager)** — Operational KPI summary, split-screen drag-and-drop dispatch board (`Unassigned Shipments Pool` ↔ `Active Driver Queue`), and a 9-column sticky-column Master Shipment Table with search, multi-filters (`Status`, `Priority`, `City`), inline `Priority` and `Status` editing, and expandable nested manifest rows.

### Data Seeding & State Synchronization

On initial load (when the Redux store is empty), `fetchSeedShipments` fetches `GET https://dummyjson.com/users?limit=25` and `GET https://dummyjson.com/carts?limit=20` in parallel, mapping each cart 1-to-1 to a recipient record and enriching each shipment with:
- `trackingId` (`TRK-1001` – `TRK-1020`)
- `assignedDriverId` (`null` or `'driver-demo'`)
- `routeOrder` (integer sequence)
- `status` (`'Unassigned' | 'Out for Delivery' | 'Delivered' | 'Failed'`)
- `priority` (`'Standard' | 'Express' | 'Fragile'`)
- `driverNote` (string)
- `codAmount` (`cart.discountedTotal`)

State updates persist to `localStorage` (`dispatchflow-shipments-v2`) and synchronize across roles and browser tabs via storage events.

```text
src/
├── app/                  # Redux store configuration and typed hooks
├── components/           # AppShell, ManifestDialog, PriorityChip, StatusChip
├── features/
│   ├── auth/             # Auth session slice
│   └── shipments/        # Normalized EntityAdapter slice, thunks, memoized selectors
├── pages/                # LoginPage, AdminPage, DriverWorkspacePage
├── services/             # Firebase client, auth service, DummyJSON API client
├── theme/                # Material UI theme customization
├── types/                # TypeScript domain interfaces
├── App.tsx               # Router and RBAC route guards
└── main.tsx              # Application entry point
```

---

## Deployment (Vercel / Netlify)

- **Vercel:** Import the repository, set build command `npm run build` and output directory `dist`, add the `VITE_FIREBASE_*` variables in **Settings → Environment Variables**, and deploy. `vercel.json` is pre-configured for SPA routing.
- **Netlify:** Set build command `npm run build`, publish directory `dist`, and add the environment variables in **Site configuration → Environment variables**.
