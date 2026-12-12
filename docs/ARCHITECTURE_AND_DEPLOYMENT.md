# Elite CareerHub – Technical & Deployment Documentation

**Product:** Elite CareerHub — *Learn. Build. Grow.*

**Parent Organization / Issuing Authority:** Elite Digital Solutions (`https://elitedigitalsolutions.co.in/`)

## 1. Architecture Documentation

The platform follows an independently deployable two-tier architecture:
- **Frontend (`frontend/`)**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6, TanStack Query v5, React Hook Form + Zod, Recharts, and Lucide React icons. Deployed on Vercel at `https://www.elitecareerhub.in/` (aliases: `https://elitecareerhub.in/`, `https://elite-internshipsportal.vercel.app/`).
- **Backend (`backend/`)**: Node.js 20, Express.js, TypeScript, Mongoose 8, JWT (access + refresh tokens), bcryptjs, Zod request validation, Multer (10 MB upload cap), PDFKit + QRCode (branded Offer Letters and Certificates), Helmet, CORS, and express-rate-limit. Deployed on Heroku.
- **Database & File Storage**: DigitalOcean Managed MongoDB (`elite_intern_portal` database) with connection pooling (`minPoolSize: 2, maxPoolSize: 20`) and MongoDB GridFS (`portalFiles` bucket) for private PDFs and assignment attachments.

### Brand Identity Alignment (`https://elitedigitalsolutions.co.in/`)
- **Primary Background**: `#020617`
- **Card Surface**: `#0B1220` with `#1E293B` borders
- **Primary Brand Blue**: `#2563EB` (`#1D4ED8` hover, `#8BB5FF` light accent)
- **Secondary Accent**: `#22C55E`
- **Typography**: `Plus Jakarta Sans` (headings), `Inter` (body), `JetBrains Mono` (reference & certificate IDs)
- **Assets**: Official `/logo.png`, `/favicon.ico`, and `/android-chrome-192x192.png` sourced directly from `https://elitedigitalsolutions.co.in/`.

---

## 2. Database Collection Documentation (`elite_intern_portal`)

| # | Collection | Purpose & Key Indexes |
|---|---|---|
| 1 | `users` | Auth accounts (`SUPER_ADMIN`, `ADMIN`, `MENTOR`, `STUDENT`). Unique index on `email`; indexes on `role`, `isActive`. |
| 2 | `interns` | Intern academic & internship profiles. Unique indexes on `userId`, `internCode`; compound indexes on `(status, technologyDomain)`, `(batchId, status)`, `(mentorId, status)`. |
| 3 | `internshipPrograms` | Program tracks, durations, modes. Unique index on `code`. |
| 4 | `internshipBatches` | Cohorts linked to programs and mentors. Unique index on `code`. |
| 5 | `documents` | Metadata for GridFS files (Offer Letters, Guidelines, Notes, References). Sparse unique index on `referenceId`; compound index on `(ownerInternId, category)`. |
| 6 | `courses` | LMS courses with publish state & objectives. Unique index on `code`. |
| 7 | `modules` | Ordered course modules. Compound index on `(courseId, orderIndex)`. |
| 8 | `lessons` | Lessons with video URLs, markdown/text notes, and embedded quizzes. Compound index on `(moduleId, orderIndex)`. |
| 9 | `enrollments` | Intern course assignments. Unique compound index on `(internId, courseId)`. |
| 10 | `assignments` | Individual or batch assignments with deadlines, priority, evaluation criteria, max marks. |
| 11 | `submissions` | Student submissions (GitHub URL, live URL, GridFS file IDs) + attempt history. Unique compound index on `(assignmentId, internId)`. |
| 12 | `evaluations` | Mentor/Admin marks, decisions, criteria scores, and feedback history. Index on `(internId, createdAt)`. |
| 13 | `progress` | Real-time computed course progress %, completed lesson/module IDs, quiz attempts. Unique compound index on `(internId, courseId)`. |
| 14 | `mentors` | Mentor profiles, specializations, and capacity. Unique index on `userId`. |
| 15 | `notifications` | In-app alerts & read timestamps. Compound index on `(userId, isRead, createdAt)`. |
| 16 | `certificates` | Issued/Revoked certificates with QR verification URL and history. Unique index on `certificateId`. |
| 17 | `attendance` | Intern attendance logs. Unique compound index on `(internId, date)`. |
| 18 | `auditLogs` | Immutable security & administrative audit trail. Indexes on `createdAt`, `(resourceType, resourceId)`. |
| 19 | `settings` | Platform configuration (company info, issuing authority, prefixes, completion thresholds). Unique index on `key`. |
| 20 | `careerResources` | Career development guides & mentorship announcements. Index on `category`, `isPublished`. |

Plus GridFS collections (`portalFiles.files` and `portalFiles.chunks`) managed automatically by MongoDB.

---

## 3. REST API Documentation

All endpoints are mounted under `/api` (except `GET /health`). Protected endpoints require `Authorization: Bearer <token>` or valid HTTP-only auth cookies.

### Health & Authentication
- `GET /health` — Service and MongoDB readiness check.
- `POST /api/auth/login` — Email/password login (rate-limited).
- `POST /api/auth/refresh` — Rotate access/refresh tokens.
- `POST /api/auth/logout` — Clear auth cookies & record audit log.
- `POST /api/auth/forgot-password` — Generate SHA-256 hashed reset token (30 min expiry).
- `POST /api/auth/reset-password` — Complete password reset using token.
- `POST /api/auth/change-password` — Authenticated password change.
- `GET /api/auth/me` — Current user + intern/mentor profile.

### Admin & Analytics
- `GET /api/admin/dashboard` — Live MongoDB KPIs, students requiring attention, recent audit activity.
- `GET /api/admin/analytics` — 8 Recharts datasets with filters (`startDate`, `endDate`, `batchId`, `technologyDomain`, `courseId`, `mentorId`, `status`).
- `GET /api/admin/interns` — Paginated, searchable, filterable intern list (`ADMIN` + `MENTOR`).
- `POST /api/admin/interns` — Create student user + intern profile (`ADMIN`).
- `GET /api/admin/interns/:id` — Full individual student monitoring dossier (`ADMIN` + assigned `MENTOR`).
- `PATCH /api/admin/interns/:id` — Update intern details, mentor, batch, status, activation (`ADMIN`).
- `POST /api/admin/interns/:id/approve-completion` — Validate thresholds and approve internship completion (`ADMIN`).
- `POST /api/admin/interns/:id/reset-password` — Issue temporary password (`ADMIN`).
- `GET /api/admin/users`, `POST /api/admin/users` — Manage admin accounts (`SUPER_ADMIN`).
- `GET /api/admin/audit-logs` — Paginated security/admin logs (`ADMIN`).
- `GET /api/settings`, `PATCH /api/settings` — Platform configuration (`ADMIN`).

### Programs, Batches, Attendance
- `GET /api/internships`, `POST /api/internships`, `PATCH /api/internships/:id`
- `GET /api/batches`, `POST /api/batches`, `PATCH /api/batches/:id`
- `GET /api/attendance`, `POST /api/attendance`

### Courses & Learning
- `GET /api/courses`, `POST /api/courses`, `GET /api/courses/:id`, `PATCH /api/courses/:id`
- `POST /api/courses/:id/modules`, `POST /api/courses/:id/lessons`, `POST /api/courses/:id/assign`
- `POST /api/courses/:id/lessons/:lessonId/complete` (`STUDENT`)
- `POST /api/courses/:id/lessons/:lessonId/quiz` (`STUDENT`)

### Assignments, Submissions & Evaluations
- `GET /api/assignments`, `POST /api/assignments`, `PATCH /api/assignments/:id`
- `GET /api/submissions`, `POST /api/submissions` (multipart up to 5 files), `PATCH /api/submissions/:id/review`
- `GET /api/evaluations`

### Documents & Offer Letters
- `GET /api/documents`, `POST /api/documents/upload`, `POST /api/documents/offer-letter`
- `POST /api/documents/provision-learning-materials` — Provision or refresh the six official starter PDF learning materials in GridFS (`ADMIN`).
- `GET /api/documents/:id`, `GET /api/documents/:id/download` (supports `?inline=true` for PDF preview; strictly enforces ownership & RBAC)

### Mentors & Career Guidance
- `GET /api/mentors`, `POST /api/mentors`, `PATCH /api/mentors/:id`, `GET /api/mentor/dashboard`
- `GET /api/career`, `POST /api/career`, `PATCH /api/career/:id`
- `POST /api/career/provision-starter-library` — Publish or refresh the professional career-development library (`ADMIN`).

### Certificates & Public Verification
- `GET /api/certificates/verify/:id` — **Public** verification endpoint (never exposes email/phone).
- `GET /api/certificates/eligibility/:internId` — Check eligibility rules before issuance.
- `POST /api/certificates/generate`, `GET /api/certificates`, `GET /api/certificates/:id/download`, `POST /api/certificates/:id/revoke`

### Student & Notifications
- `GET /api/student/dashboard`, `PATCH /api/student/profile`
- `GET /api/notifications`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read`

---

## 4. Environment Variable Guide

### Frontend (`frontend/.env` / Vercel)
- `VITE_API_BASE_URL`: Production API URL. With the root `vercel.json` services setup, use `/api` (same origin as `https://www.elitecareerhub.in`).
- `VITE_APP_NAME`: `Elite CareerHub`

### Backend (`backend/.env` / Heroku Config Vars)
- `NODE_ENV`: `production`
- `PORT`: Provided automatically by Heroku
- `MONGODB_URI`: DigitalOcean Managed MongoDB connection string with `tls=true` and database `elite_intern_portal`
- `MONGODB_DB_NAME`: `elite_intern_portal`
- `JWT_SECRET`: 64+ char random secret (`openssl rand -hex 32`)
- `JWT_REFRESH_SECRET`: Separate 64+ char random secret
- `FRONTEND_URL`: comma-separated allowed portal origins, primary first: `https://www.elitecareerhub.in,https://elitecareerhub.in,https://elite-internshipsportal.vercel.app` (the first entry is used for emailed links)
- `APP_BASE_URL`: Production backend/portal URL (e.g. `https://www.elitecareerhub.in`)
- `ADMIN_EMAIL` / `ADMIN_INITIAL_PASSWORD`: Used only when executing `npm run seed`

---

## 5. Deployment Instructions

### DigitalOcean Managed MongoDB Setup
1. **Database & Dedicated User**: In your existing DigitalOcean Managed MongoDB cluster, create a dedicated database user (e.g., `elite_intern_app`) with `readWrite` permissions scoped **only** to the `elite_intern_portal` database. Do not reuse admin credentials or modify unrelated databases.
2. **TLS**: Enforce TLS (`tls=true`) and download the DigitalOcean CA certificate if configuring strict certificate verification.
3. **Trusted Sources & Heroku Outbound IP Constraint**:
   - Standard Heroku Common Runtime dynos use **dynamic outbound IP addresses** across AWS `us-east-1` / `eu-west-1`.
   - **Never** open DigitalOcean Trusted Sources to `0.0.0.0/0` in production.
   - Recommended supported connectivity options:
     1. **Static Outbound IP Add-on** on Heroku (e.g., QuotaGuard Static / Fixie Socks) routed via SOCKS5/proxy or a Heroku Private Space / Shield Private Space with stable outbound NAT IPs whitelisted in DigitalOcean Trusted Sources.
     2. Or host the backend inside the same DigitalOcean VPC (e.g., App Platform / Droplet) if you prefer native DigitalOcean VPC peering without proxy overhead.

### Heroku Backend Deployment
1. Before selecting a dyno type, inspect your Heroku account credits, current pricing, and monthly billing (`heroku ps:type` / Heroku Billing Dashboard). Do not assume $5/month credits cover Basic/Standard dynos indefinitely.
2. Deploy the `backend/` directory (e.g., `git subtree push --prefix backend heroku main` or Heroku GitHub deploy with root `backend/`).
3. Set Heroku Config Vars (`NODE_ENV`, `MONGODB_URI`, `MONGODB_DB_NAME`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL`, `APP_BASE_URL`).
4. Run initial Super Admin seed once: `heroku run npm run seed`.
5. Provision the official learning library once with `heroku run npm run seed:materials`, or use **Admin → Learning Materials → Add Starter Materials** in the deployed portal.
6. Provision the career-development library with `heroku run npm run seed:career`, or use **Career Guidance → Add Starter Resources** in the deployed portal.
7. Verify `GET https://<heroku-app>.herokuapp.com/health` returns `200 OK` with `"database": "connected"`.

### Vercel Deployment
1. Import the repository into Vercel. The root `vercel.json` defines the `frontend` and `backend` services plus the `/api/*` rewrite.
2. Framework Preset: `Vite`, Build Command: `npm run build`, Output Directory: `dist` (under `frontend/`).
3. Set `VITE_API_BASE_URL=/api` so the browser calls the same origin.
4. Bind the custom domains `www.elitecareerhub.in` (canonical) and `elitecareerhub.in` (redirects to `www`) in Vercel Domains and configure DNS to Vercel. The `elite-internshipsportal.vercel.app` deployment URL redirects to the canonical domain.
5. SPA routing is handled by the root `vercel.json` rewrite to the frontend service.

---

## 6. Testing Results

Executed in this workspace after all final code edits:
- **Backend Typecheck & Build**: `tsc --noEmit` and `tsc` exited with `0` (0 errors).
- **Frontend Typecheck & Production Build**: `tsc --noEmit` and `vite build` exited with `0` (0 errors).
- **Backend E2E Integration Suite (`backend/tests/portal.e2e.test.ts`)**: Executed via Vitest + Supertest against live `mongod v7.0.30` — **8/8 test blocks passed** covering Admin/Student/Mentor logins, invalid credentials, protected routes, RBAC, student data isolation, intern creation, Offer Letter PDF generation & authorization, course/module/lesson/quiz workflows & progress math, assignment creation/submission/evaluation, completion approval enforcement, certificate generation & public verification & revocation, and live dashboard metrics.
- **Frontend UI & Responsiveness Suite (`frontend/tests/portal.ui.test.tsx`)**: Executed via Vitest + React Testing Library — **3/3 tests passed** covering official branded Login without public signup, responsive mobile drawer toggle (`lg:hidden` + drawer open/close), and Certificate Verification page.

---

## 7. Remaining Limitations
- **Email Delivery**: SMTP hooks are prepared via `SMTP_*` environment variables, but no third-party email provider is hardwired; when SMTP is not configured, forgot-password safely reports `emailSent: false` without fabricating email delivery, and admins can also issue temporary passwords directly.
- **GridFS Capacity**: Documents and assignment attachments are stored in MongoDB GridFS (10 MB per-file upload limit). If large video files or high-volume archival storage are needed later, an S3-compatible object store should be added.
- **Heroku Outbound IP Networking**: Production DigitalOcean firewall whitelisting requires choosing a static-IP mechanism (QuotaGuard/Fixie or Heroku Private Space) or hosting the API inside DigitalOcean VPC before going live.
