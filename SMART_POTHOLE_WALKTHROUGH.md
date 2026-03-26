# Smart Pothole Detection System — Walkthrough & Run Guide

This project is now aligned to your ESP32 + Edge Impulse workflow **without changing your existing UI pages** (`index.html`, `report.html`, `admin.html`).

---

## 1) What this system does

You already run ML on ESP32 (Edge Impulse). The web app does **not** run ML.

### ESP32 side (already done by you)
- Reads MPU6050 time-series data (`ax, ay, az`, etc.)
- Runs Edge Impulse classifier
- Sends output to Firebase Realtime DB
  - `sensor_data/latest`
  - `potholes` (for detected potholes)

### Web platform side (this repo)
- **Live Dashboard (Public):** real-time sensor + ML status + map
- **User Portal:** manual pothole report with location + image upload
- **Admin Portal:** login, manage ML/user potholes, resolve/dismiss tracking

---

## 2) Current stack in this repo

> Note: You asked for React + Tailwind, but also asked to keep existing UI.  
> This implementation keeps your current premium dark UI (HTML/CSS/JS) and upgrades backend to production-ready patterns.

- Frontend: Vanilla HTML + JS + CSS (existing premium UI preserved)
- Backend: Node.js + Express + Socket.IO
- Databases:
  - Firebase Realtime Database (live ML stream)
  - MongoDB Atlas (reports + synced potholes)
- Auth: JWT for admin routes
- Upload: Multer (`/uploads`)
- Charts: Chart.js (admin analytics)
- Maps: Google Maps JavaScript API

---

## 3) Folder map

- `index.html` → Public live command center
- `report.html` → Citizen report portal
- `admin.html` → Admin dashboard
- `login.html` → Admin login page
- `js/app.js` → shared API helper, websocket, toast logic
- `server/index.js` → main Express app + sockets + routes
- `server/services/firebaseSync.js` → Firebase polling + normalization + Mongo sync
- `server/routes/reports.js` → report APIs + image upload + resolve/dismiss
- `server/routes/potholes.js` → pothole listing + status updates
- `server/routes/analytics.js` → admin summary/timeline/severity stats
- `server/middleware/auth.js` → JWT verification middleware
- `uploads/` → uploaded report images

---

## 4) Environment setup

### Server env file
Use `server/.env`.

Already configured with your provided values, including:
- `PORT`
- `MONGO_URI`
- `FIREBASE_DB_URL`
- `FIREBASE_SECRET`
- `GOOGLE_MAPS_API_KEY`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

Also included:
- `server/.env.example` (template)
- root `.env` placeholder (for convenience/documentation)

---

## 5) Run locally (Windows) — exact commands

### A) Start server from project root

Use this if terminal is opened in project root (`esp322`):

```powershell
npm --prefix server install
npm --prefix server start
```

### B) Start server from inside `server/`

Use this if terminal is already in `esp322/server`:

```powershell
npm install
npm start
```

### C) Open in browser

- `http://localhost:3000/` → Live Dashboard
- `http://localhost:3000/report.html` → User portal
- `http://localhost:3000/login.html` → Admin login

Admin credentials:
- Email: `admin@gmail.com`
- Password: `123456`

### D) Quick API smoke tests (PowerShell)

```powershell
# Health-style live data check
Invoke-RestMethod -Uri "http://localhost:3000/api/live-data" -Method GET | ConvertTo-Json -Depth 5

# Admin login check
$loginBody = @{ email = 'admin@gmail.com'; password = '123456' } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/admin/login" -Method POST -ContentType "application/json" -Body $loginBody | ConvertTo-Json

# Public report submit check (alias endpoint)
$body = @{ lat = 12.9716; lng = 77.5946; description = 'Test report from docs'; severity = 'medium'; userName = 'Tester' }
Invoke-RestMethod -Uri "http://localhost:3000/api/report" -Method POST -ContentType "application/x-www-form-urlencoded" -Body $body | ConvertTo-Json
```

### E) Common issue: `ENOENT package.json`

If you see this error, it means you started npm from wrong folder.

Fix options:

```powershell
# Option 1: from root
npm --prefix server start
```

```powershell
# Option 2: go to server first
cd .\server
npm start
```

---

## 6) API contracts

### Auth
- `POST /api/admin/login`
  - body: `{ "email": "...", "password": "..." }`
  - returns JWT token

### Reports
- `POST /api/report` (alias) and `POST /api/reports` (main)
- `GET /api/reports` (admin token required)
- `PATCH /api/reports/:id` (admin token required)
- `PUT /api/reports/:id/resolve` (admin token required)
- `PUT /api/reports/:id/dismiss` (admin token required)
- `DELETE /api/reports/:id` (admin token required)

### Firebase Live Data
- `GET /api/live-data`
  - returns normalized latest sensor payload from cache/Firebase

### ML Potholes
- `GET /api/potholes`
- `PATCH /api/potholes/:id` (admin token required)
- `DELETE /api/potholes/:id` (admin token required)

### Analytics
- `GET /api/analytics/summary`
- `GET /api/analytics/timeline`
- `GET /api/analytics/severity`

---

## 7) Firebase schema expected

### `sensor_data/latest`
```json
{
  "ax": 0,
  "ay": 0,
  "az": 0,
  "gx": 0,
  "gy": 0,
  "gz": 0,
  "label": "POTHOLE",
  "score": 0.82,
  "latitude": 12.34,
  "longitude": 56.78
}
```

### `potholes`
Each child can contain either:
- `lat/lng` or `latitude/longitude`
- `label` (`POTHOLE`, `NORMAL`, `large_pothole`, etc.)
- `score`

The backend now normalizes these shapes automatically.

---

## 8) Important behavior implemented

- JWT admin auth added; admin routes secured
- Existing admin UI remains compatible (token auto-attached in `js/app.js`)
- `/api/live-data` available for external dashboard/mobile integrations
- ML labels normalized for both:
  - ESP format (`POTHOLE` / `NORMAL`)
  - previous dashboard format (`large_pothole` / `small_pothole` / `plane_road`)
- Real-time Socket.IO continues working for live dashboard and admin updates

---

## 9) Production hardening checklist (recommended next)

- Replace default `JWT_SECRET` with a long random secret
- Rotate exposed API keys/secrets before public deployment
- Add request validation (`zod`/`joi`)
- Add rate limiting + Helmet + compression
- Move uploads to Cloudinary/S3 for scale
- Add HTTPS + reverse proxy (Nginx)
- Add CI checks + automated tests

---

## 10) If you still want React + Tailwind migration

I can do this as **Phase 2** while preserving the same UI theme and behavior:
- Create `client/` React app
- Keep same pages/features and route structure
- Reuse current backend APIs
- Preserve dark premium look

(Think of it as same car body, stronger engine, and a cleaner cockpit.)
