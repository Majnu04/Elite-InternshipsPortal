# Elite CareerHub – By Elite Digital Solutions

**Elite CareerHub** (`https://www.elitecareerhub.in/`) is the official internship management, learning management (LMS), mentorship, evaluation, offer letter, and certificate verification platform by **Elite Digital Solutions** (`https://elitedigitalsolutions.co.in/`).

**Tagline:** Learn. Build. Grow.

## Repository Structure

```
Elite_Internships/
├── backend/                 # Express + TypeScript + Mongoose REST API (Heroku-ready)
│   ├── assets/logo.png      # Official Elite Digital Solutions logo for PDF generation
│   ├── src/
│   │   ├── config/          # Environment validation, MongoDB pooling, GridFS bucket
│   │   ├── controllers/     # Route handlers (auth, admin, courses, assignments, docs, certs)
│   │   ├── middleware/      # JWT auth, RBAC, Zod validation, Multer file limits
│   │   ├── models/          # 20 Mongoose schemas with compound/unique indexes
│   │   ├── routes/          # REST API routing table
│   │   ├── services/        # PDFKit + QRCode generation, metrics, notifications, audit
│   │   ├── utils/           # JWT helpers, error classes, seedAdmin script
│   │   ├── validators/      # Zod input schemas
│   │   ├── app.ts           # Express application factory
│   │   └── server.ts        # HTTP server & graceful shutdown
│   ├── tests/               # Supertest + Vitest end-to-end tests against real MongoDB
│   └── Procfile             # Heroku web process entry
├── frontend/                # React + TypeScript + Vite + Tailwind + Recharts SPA (Vercel-ready)
│   ├── public/              # Official logo.png, favicon.ico, android-chrome-192x192.png
│   ├── src/
│   │   ├── components/      # Accessible UI components & ProtectedRoute
│   │   ├── context/         # AuthContext (JWT + automatic refresh)
│   │   ├── layouts/         # Responsive PortalLayout with mobile drawer
│   │   ├── pages/           # Auth, Admin (18 sections), Mentor, Student, Public Verification
│   │   ├── services/        # API fetch wrapper + protected binary file downloads
│   │   ├── types/           # Frontend TypeScript models
│   │   └── utils/           # Formatting & YouTube embed helpers
│   ├── tests/               # Vitest + React Testing Library UI & responsiveness tests
│   └── vercel.json          # SPA rewrite rules
├── shared/types/            # Shared domain constants & DTO types
├── docs/                    # Architecture, Schema, API, and Deployment Guides
├── .env.example             # Placeholder environment variables
└── PROGRESS.md              # Phase completion tracker
```

## Quick Start (Local Development)

### Prerequisites
- Node.js `>= 20.x`
- MongoDB `7.x` (local `mongod` or DigitalOcean Managed MongoDB URI)

### 1. Configure Environment Variables
Copy placeholders from `.env.example` into `backend/.env` and `frontend/.env`:

```bash
cp .env.example backend/.env
cp .env.example frontend/.env
```

### 2. Install & Seed Initial Super Admin
```bash
cd backend
npm install
npm run seed
npm run dev
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` to `http://localhost:5000`.

## Running Tests

### Backend Integration Tests (requires local `mongod`)
```bash
mkdir -p /tmp/eds-test-mongo
mongod --dbpath /tmp/eds-test-mongo --port 27099 --bind_ip 127.0.0.1 --fork --logpath /tmp/eds-test-mongo/mongod.log
cd backend && npm test
mongod --dbpath /tmp/eds-test-mongo --shutdown
```

### Frontend UI & Responsiveness Tests
```bash
cd frontend && npm test
```

## Full Documentation
See [docs/ARCHITECTURE_AND_DEPLOYMENT.md](docs/ARCHITECTURE_AND_DEPLOYMENT.md) for:
- System Architecture & Security Controls
- All 20+ MongoDB Collections & Indexes (including `webinarevents`, `webinarregistrations`, `webinarcampaigns`, `webinaremaillogs`, `webinartemplates`, `webinaroptouts`)
- Complete REST API Reference
- Vercel Pro, Heroku, and DigitalOcean Managed MongoDB Deployment Guide

### Webinar & Event Invitation Manager Module
- **Admin UI (`/admin/webinars`)**: Dashboard, Create/Edit Webinar (draft & publish), Excel/CSV upload (`.xlsx`, `.xls`, `.csv`) with interactive column mapping, row validation/repair & duplicate handling (`skip` / `update`), personalized HTML email preview, test email send, bulk campaign confirmation & controlled batch sending, Invitation History (metrics, logs, retries, formula-safe CSV report export), and Custom Templates.
- **Public Preference / Unsubscribe (`/webinar-preferences/:token`)**: Recipients can opt out of optional event communications; future campaigns automatically mark opted-out recipients as `Skipped`.
- **Key Backend Endpoints**:
  - `GET /api/admin/webinars/overview`, `GET/POST /api/admin/webinars`, `GET/PUT/DELETE /api/admin/webinars/:id`
  - `POST /api/admin/webinars/:id/parse-file`, `POST /api/admin/webinars/:id/validate-import`, `POST /api/admin/webinars/:id/import`
  - `GET/PUT/DELETE /api/admin/webinars/:id/registrations(/:registrationId)`
  - `POST /api/admin/webinars/:id/preview-email`, `POST /api/admin/webinars/:id/send-test-email`
  - `GET/POST /api/admin/webinars/:id/campaigns`, `POST .../start`, `POST .../process-batch`, `POST .../retry-failed`, `GET .../export`
  - `GET/POST /api/webinars/unsubscribe/:token`
