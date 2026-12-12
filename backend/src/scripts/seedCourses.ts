import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { env } from '../config/env';
import { Course, ICourseTaskBlueprint } from '../models/Course';
import { Module } from '../models/Module';
import { Lesson, IQuizQuestion } from '../models/Lesson';
import { User } from '../models/User';
import { Intern } from '../models/Intern';
import { InternshipProgram } from '../models/InternshipProgram';
import { autoAssignMatchingCoursesForIntern } from '../services/courseAssignment.service';
import { CourseSeed, OFFICIAL_DOMAIN_COURSES } from './officialDomainCourses';
import { getLessonEnrichment } from './lessonEnrichments';

const COURSE_CATALOG: CourseSeed[] = [
  {
    code: 'EDS-FS-101',
    title: 'Full Stack Web Engineering Track',
    category: 'Full Stack Web Development',
    level: 'Intermediate',
    estimatedHours: 48,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Full Stack Web Development', 'Full Stack Development', 'Full Stack', 'Web Development', 'React', 'Node.js'],
    description:
      'Step-by-step production Full Stack Engineering track covering TypeScript, React UI systems, Express REST APIs, MongoDB schema design, JWT authentication, and cloud deployment across a structured up-to-16-week internship lifecycle.',
    objectives: [
      'Design modular, accessible React + TypeScript interfaces with Tailwind CSS and state management',
      'Architect secure Node.js + Express REST APIs with Zod validation and role-based access control',
      'Model relational and document collections cleanly in MongoDB using Mongoose indexes and aggregations',
      'Implement automated integration testing and deploy full-stack applications to production',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Responsive Frontend Dashboard & Form Validation',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Build a responsive React + TypeScript interface with reusable cards, modal forms, Zod validation, and clean loading/empty/error states.',
        instructions:
          '1. Create a modular React + TypeScript repository with Vite and Tailwind CSS.\n2. Build a responsive navigation shell supporting mobile and desktop viewports.\n3. Implement at least one validated form (React Hook Form + Zod) and searchable data table.\n4. Push your clean source code to GitHub with a clear README.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Responsive layout works cleanly across mobile, tablet, and desktop',
          'Strict TypeScript types with zero any shortcuts or compiler warnings',
          'Proper loading, empty, and validation error handling',
          'Clean Git commit history and setup documentation',
        ],
      },
      {
        title: 'Task 2: Secure Express + MongoDB REST API Service',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Develop a role-protected Node.js + Express REST API backed by MongoDB Atlas/local Mongoose schemas, bcrypt password hashing, and JWT auth.',
        instructions:
          '1. Design Mongoose models with timestamps and unique/compound indexes.\n2. Implement login, protected endpoints, and role-based authorization middleware.\n3. Validate every request body using Zod schemas and centralize error handling.\n4. Document all API routes and sample payloads in your repository README.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Passwords hashed with bcrypt and secrets loaded via environment variables',
          'Unauthorized and forbidden routes enforce 401/403 status codes on backend',
          'Consistent JSON API error structure and Zod input validation',
          'Indexed MongoDB queries and clean controller-service separation',
        ],
      },
      {
        title: 'Task 3: Full Stack Capstone & Production Deployment',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Integrate your React frontend and Express API end-to-end, write automated verification tests, and deploy live with health checks.',
        instructions:
          '1. Connect frontend API client cleanly with token handling and error recovery.\n2. Write integration tests covering auth, CRUD workflows, and access control.\n3. Deploy frontend + backend live and verify /api/health returns 200 OK.\n4. Submit both GitHub repository URL and live deployment URL.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Complete end-to-end persistence in MongoDB with real user workflows',
          'Passing automated test suite verified before submission',
          'Secure CORS, rate limiting, and clean production environment config',
          'Live deployed URL verified and functional',
        ],
      },
    ],
    modules: [
      {
        title: 'Modern Frontend Architecture with React & TypeScript',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Master semantic UI composition, TypeScript interfaces, React hooks, and data-fetching patterns with TanStack Query.',
        outcomes: [
          'Organize reusable UI primitives and feature modules',
          'Eliminate prop-drilling and stale state with TanStack Query caching',
        ],
        lessons: [
          {
            title: 'Component Architecture, TypeScript Props & Responsive Tailwind Layouts',
            summary:
              'Learn how to split screens into clean layout shells, reusable UI primitives, and strongly typed feature components.',
            durationMinutes: 35,
            content: `1. Why Modular Architecture Matters
Large single-file components slow down onboarding and cause regressions. Split every page into:
- Presentational UI primitives (Badge, Modal, EmptyState, LoadingState)
- Feature forms/tables using clear TypeScript interfaces
- Typed API service helpers

2. TypeScript Best Practices in React
- Define explicit interfaces for API payloads and component props.
- Avoid implicit "any" types so build-time checks catch contract mismatches before deployment.
- Use discriminated unions for view states (loading, empty, error, ready).

3. Responsive Layout Checklist
- Build mobile-first grids using Tailwind breakpoints (grid-cols-1 md:grid-cols-2 lg:grid-cols-3).
- Ensure navigation collapses cleanly into a mobile drawer below the lg breakpoint.
- Keep action buttons accessible and readable without horizontal overflow.`,
            resources: [
              { label: 'React Official Docs: Thinking in React', url: 'https://react.dev/learn/thinking-in-react', type: 'Link' },
              { label: 'TypeScript Handbook for React', url: 'https://www.typescriptlang.org/docs/handbook/react.html', type: 'Document' },
              { label: 'Tailwind CSS Responsive Design Guide', url: 'https://tailwindcss.com/docs/responsive-design', type: 'Link' },
            ],
            quiz: {
              title: 'Frontend Architecture Check',
              passingScore: 70,
              questions: [
                {
                  question: 'Which approach best prevents API contract bugs before runtime in a React + Vite app?',
                  options: [
                    'Defining shared TypeScript interfaces and strict compiler checks',
                    'Disabling TypeScript checks in tsconfig.json',
                    'Using plain JavaScript objects without validation',
                    'Storing all server state in window globals',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Explicit TypeScript interfaces paired with tsc --b catch mismatched fields at compile time.',
                },
                {
                  question: 'In Tailwind CSS, what does "grid-cols-1 md:grid-cols-3" achieve?',
                  options: [
                    'Shows 3 columns only on small phones',
                    'Stacks items in 1 column on mobile and expands to 3 columns at medium screens and up',
                    'Hides the grid on desktop viewports',
                    'Forces horizontal scrolling on tablets',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Tailwind uses mobile-first breakpoints: unprefixed applies everywhere, md: applies at >=768px.',
                },
                {
                  question: 'What states should every data-driven dashboard view explicitly handle?',
                  options: [
                    'Only the success state',
                    'Loading, Empty, Error, and Loaded data states',
                    'Hardcoded placeholder metrics',
                    'Console logs without user feedback',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Production screens clearly communicate loading, empty database states, and actionable errors.',
                },
              ],
            },
          },
          {
            title: 'Server State Management with TanStack Query & Form Validation with Zod',
            summary:
              'Manage asynchronous API caching, mutations, cache invalidation, and schema-driven form validation cleanly.',
            durationMinutes: 40,
            content: `1. Separating Server State from UI State
Use useState for local form inputs and modals, and use TanStack Query (useQuery / useMutation) for remote API data:
- Automatic loading/error flags
- Query key invalidation after mutations (queryClient.invalidateQueries)
- Prevents stale dashboard counts after creating or updating records

2. Validating Forms with React Hook Form + Zod
- Define one Zod schema describing required fields, email formats, min lengths, and numeric bounds.
- Show field-level validation messages inline before submitting to the server.
- Always pair frontend validation with identical server-side Zod validation.`,
            resources: [
              { label: 'TanStack Query Overview', url: 'https://tanstack.com/query/latest/docs/framework/react/overview', type: 'Link' },
              { label: 'Zod Schema Validation Docs', url: 'https://zod.dev/', type: 'Document' },
            ],
            quiz: {
              title: 'State & Validation Assessment',
              passingScore: 70,
              questions: [
                {
                  question: 'Why do we call queryClient.invalidateQueries after a successful useMutation?',
                  options: [
                    'To delete the database collection',
                    'To mark cached queries stale so UI refetches fresh data automatically',
                    'To log the user out of the session',
                    'To bypass backend authentication',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Invalidating relevant query keys ensures lists and metrics stay synchronized with MongoDB.',
                },
                {
                  question: 'If frontend forms already validate inputs with Zod, why must the Express backend also validate requests?',
                  options: [
                    'Frontend checks can be bypassed via direct HTTP clients like curl or Postman',
                    'Express cannot parse JSON without frontend Zod',
                    'Zod only works inside browsers',
                    'MongoDB rejects JSON unless validated twice',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Client validation improves UX, while server validation enforces actual security and data integrity.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Backend Engineering with Node.js, Express & TypeScript',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Build maintainable REST APIs with modular routing, centralized async error handling, JWT sessions, and security middleware.',
        outcomes: [
          'Structure routes, validators, controllers, and services cleanly',
          'Implement stateless JWT authentication and role authorization guards',
        ],
        lessons: [
          {
            title: 'Layered Express Architecture, Error Handling & Request Validation',
            summary:
              'Understand how Route -> Middleware -> Validator -> Controller -> Service keeps backend code clean and testable.',
            durationMinutes: 35,
            content: `1. Request Lifecycle in Express
Every incoming request passes through:
1) Security headers (helmet), CORS, JSON body parser, and rate limiter
2) Route matching and authentication middleware
3) Role permission guard (e.g., ADMIN vs MENTOR vs STUDENT)
4) Zod validation middleware (req.body)
5) Controller orchestrating Mongoose/business services
6) Centralized error handler formatting clean HTTP responses

2. Why Async Error Wrappers Matter
Wrap async controllers with asyncHandler so rejected promises automatically forward to the global error middleware without crashing Node.js.`,
            resources: [
              { label: 'Express.js Routing & Middleware Guide', url: 'https://expressjs.com/en/guide/using-middleware.html', type: 'Link' },
              { label: 'Node.js Best Practices Checklist', url: 'https://github.com/goldbergyoni/nodebestpractices', type: 'Document' },
            ],
            quiz: {
              title: 'Express API Architecture Check',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the main responsibility of centralized error middleware in Express?',
                  options: [
                    'Restarting the database on every 404',
                    'Returning consistent HTTP status codes and safe error payloads without leaking stack traces in production',
                    'Bypassing authentication on POST requests',
                    'Serving static HTML images',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Centralized error handling standardizes error JSON and hides internal stack details in production.',
                },
                {
                  question: 'Where should ObjectId format validation happen before querying MongoDB?',
                  options: [
                    'Only inside CSS stylesheets',
                    'In backend helper/validator checks so malformed IDs return 400 instead of 500 CastError',
                    'Never; allow MongoDB to crash',
                    'Only in browser localStorage',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Checking mongoose.Types.ObjectId.isValid prevents uncaught CastErrors and returns clean 400 errors.',
                },
              ],
            },
          },
          {
            title: 'Authentication, bcrypt Hashing & Role-Based Access Control (RBAC)',
            summary:
              'Secure user logins with bcrypt salt rounds, JWT signing, and strict server-side ownership checks.',
            durationMinutes: 40,
            content: `1. Password Storage Rules
- Never store plaintext passwords or log credentials.
- Hash passwords using bcrypt (10-12 salt rounds) before saving to MongoDB.
- Exclude passwordHash from queries unless explicitly verifying login credentials.

2. JWT & Role Guards
- Issue short-lived signed JWT tokens containing userId and role.
- Enforce role permissions (SUPER_ADMIN, ADMIN, MENTOR, STUDENT) inside backend middleware.
- Verify resource ownership on every single-record endpoint (e.g., a student can only read their own documents, submissions, and certificates).`,
            resources: [
              { label: 'OWASP Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html', type: 'Document' },
              { label: 'JWT Introduction & Best Practices', url: 'https://jwt.io/introduction', type: 'Link' },
            ],
            quiz: {
              title: 'Security & RBAC Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must document and submission ownership checks run on the backend API even if the frontend hides admin buttons?',
                  options: [
                    'To improve CSS animations',
                    'Because users can inspect tokens and call API endpoints directly with modified record IDs (IDOR prevention)',
                    'Because React Router validates JWT signatures automatically',
                    'Because MongoDB encrypts all IDs automatically',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Frontend route hiding is UX only; server-side authorization prevents Insecure Direct Object Reference (IDOR) attacks.',
                },
                {
                  question: 'Which hashing algorithm family is recommended for storing user passwords?',
                  options: ['Base64 encoding', 'MD5', 'bcrypt / Argon2 with per-password salt', 'SHA-1 without salt'],
                  correctOptionIndex: 2,
                  explanation: 'Adaptive slow hashes like bcrypt resist brute-force and rainbow-table attacks.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'MongoDB Data Modeling, GridFS & Progress Analytics',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Design scalable Mongoose schemas, indexes, aggregation pipelines, and file storage patterns.',
        outcomes: [
          'Model one-to-many and many-to-many collections using ObjectId references',
          'Optimize dashboard queries with compound indexes and aggregations',
        ],
        lessons: [
          {
            title: 'Mongoose Schema Design, Indexing & Aggregations',
            summary:
              'Learn when to embed subdocuments vs reference separate collections and how indexes speed up queries.',
            durationMinutes: 35,
            content: `1. Referencing vs Embedding
- Embed bounded subdocuments that always belong together (e.g., quiz questions inside a lesson, task blueprints inside a course).
- Reference unbounded or shared entities across collections (e.g., Intern -> Enrollment -> Course, Submission -> Assignment -> Evaluation).

2. Compound & Unique Indexes
- Unique indexes (email, internCode, course.code) guarantee uniqueness at database level.
- Compound unique indexes like { internId: 1, courseId: 1 } on Enrollment prevent duplicate course registrations.

3. Connection Reuse in Serverless Environments
Cache the Mongoose connection promise globally so Vercel Functions reuse warm sockets instead of exhausting connection pools.`,
            resources: [
              { label: 'MongoDB Data Modeling Guide', url: 'https://www.mongodb.com/docs/manual/data-modeling/', type: 'Link' },
              { label: 'Mongoose Indexes Documentation', url: 'https://mongoosejs.com/docs/guide.html#indexes', type: 'Document' },
            ],
            quiz: {
              title: 'MongoDB Modeling Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What problem does a unique compound index on { internId: 1, courseId: 1 } solve in Enrollment?',
                  options: [
                    'Encrypts course titles',
                    'Prevents enrolling the exact same intern into the same course multiple times',
                    'Automatically deletes completed courses',
                    'Increases document size limit beyond 16MB',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'A compound unique index enforces enrollment uniqueness atomically at the database layer.',
                },
                {
                  question: 'Why should serverless Node.js apps cache the Mongoose connection across invocations?',
                  options: [
                    'To avoid opening a brand-new TLS handshake and exhausting database connection limits on every request',
                    'Because MongoDB only accepts 1 query per socket',
                    'To disable CORS checks',
                    'To bypass password hashing',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Reusing cached connections dramatically reduces latency and prevents connection pool exhaustion.',
                },
              ],
            },
          },
          {
            title: 'Real-Time Metric Calculation & Binary File Storage (GridFS)',
            summary:
              'Calculate truthful student completion progress and store downloadable PDFs securely.',
            durationMinutes: 30,
            content: `1. Honest Dynamic Progress Calculation
Never hardcode completion percentages. Calculate progress directly from database counts:
- progressPercentage = Math.round((completedLessonsInCourse / totalPublishedLessons) * 100)
- Recalculate whenever a student completes a lesson OR whenever an admin publishes/removes lessons.

2. GridFS for PDFs & Submissions
Store generated offer letters, certificates, and student upload files in GridFS buckets, and stream them ONLY through authenticated endpoints that verify user ownership or admin authorization.`,
            resources: [
              { label: 'MongoDB GridFS Specification', url: 'https://www.mongodb.com/docs/manual/core/gridfs/', type: 'Link' },
            ],
            quiz: {
              title: 'Progress & Storage Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'When a new lesson is added to a published course, what should happen to enrolled students’ progress percentages?',
                  options: [
                    'Stay frozen at 100% forever',
                    'Be recalculated dynamically against the updated total published lesson count',
                    'Reset quiz scores to zero',
                    'Delete their certificates',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Progress must always reflect the genuine ratio of completed lessons to current published lessons.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Testing, CI/CD & Production Deployment',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Verify entire user journeys with Vitest + Supertest and deploy multi-service applications cleanly.',
        outcomes: [
          'Write repeatable integration tests for authentication and access control',
          'Configure health endpoints, CORS allowlists, and production environment variables',
        ],
        lessons: [
          {
            title: 'End-to-End API Testing with Vitest & Supertest',
            summary:
              'Test real HTTP routes, database persistence, and authorization boundaries before shipping.',
            durationMinutes: 35,
            content: `1. What Good Integration Tests Cover
- Authentication happy path + 401 invalid credentials
- Role guards returning 403 for students accessing admin endpoints
- Data isolation verifying Student A cannot read or download Student B records
- Business workflows (course enrollment, lesson completion, assignment submission, certificate eligibility)

2. Keeping Test Databases Isolated
Always point TEST_MONGODB_URI to an isolated test database so production or staging data is never altered during test runs.`,
            resources: [
              { label: 'Vitest Documentation', url: 'https://vitest.dev/guide/', type: 'Link' },
              { label: 'Supertest GitHub Docs', url: 'https://github.com/ladjs/supertest', type: 'Document' },
            ],
            quiz: {
              title: 'Testing & Verification Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which HTTP status code should be returned when an authenticated student attempts an admin-only action?',
                  options: ['200 OK', '401 Unauthorized', '403 Forbidden', '500 Internal Server Error'],
                  correctOptionIndex: 2,
                  explanation: '401 indicates missing/invalid authentication, while 403 indicates valid authentication without required role permission.',
                },
              ],
            },
          },
          {
            title: 'Multi-Service Deployment, Health Checks & Production Monitoring',
            summary:
              'Deploy frontend and Express backend under unified routing with zero hardcoded localhost URLs.',
            durationMinutes: 30,
            content: `1. Unified /api Routing
Route /api/* requests to the backend Express service and /* routes to the SPA frontend bundle with fallback routing so direct deep-links (/admin/courses, /student/assignments) never 404.

2. Production Readiness Checklist
- Never commit .env files; provide .env.example placeholders only.
- Expose GET /api/health returning service + database connection status.
- Configure strict CORS allowlists matching deployed origins.`,
            resources: [
              { label: 'Vercel Services Architecture Docs', url: 'https://vercel.com/docs/services', type: 'Link' },
            ],
            quiz: {
              title: 'Deployment Readiness Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must frontend API calls use relative "/api" paths in a unified multi-service deployment?',
                  options: [
                    'Relative paths work identically across preview URLs, production domains, and local dev without CORS/localhost breakage',
                    'Browsers block relative URLs on HTTPS',
                    'Hardcoding localhost:5000 is faster in production',
                    'Relative URLs disable authentication headers',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Same-origin /api paths avoid cross-origin mismatches and hardcoded local ports in production.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-DE-101',
    title: 'Data Engineering & Modern ETL Pipelines',
    category: 'Data Engineering',
    level: 'Intermediate',
    estimatedHours: 46,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Data Engineering', 'Data Engineer', 'Data Analytics', 'ETL', 'Big Data', 'Databases'],
    description:
      'Hands-on Data Engineering curriculum guiding interns from dimensional SQL modeling and Python ETL pipelines to Apache Spark transformations, data quality validation, and orchestrated cloud warehouses.',
    objectives: [
      'Design normalized OLTP schemas and analytical Star Schemas for fast business reporting',
      'Build idempotent, fault-tolerant Python ETL pipelines with schema and null-rate validation',
      'Process large datasets using columnar Parquet storage, DuckDB, and Apache Spark (PySpark)',
      'Orchestrate scheduled DAG workflows and implement Bronze-Silver-Gold Medallion architecture',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: E-Commerce Star Schema & Analytical SQL Queries',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Transform raw transactional order CSV tables into a clean Dimensional Star Schema (fact_orders, dim_customers, dim_products, dim_date) with window-function analytics.',
        instructions:
          '1. Define DDL scripts creating dimension and fact tables with primary/foreign keys and indexes.\n2. Write 5 analytical SQL queries using CTEs and window functions (RANK, LAG, running totals).\n3. Include an ERD diagram (Mermaid or PNG) and explain Slowly Changing Dimensions (Type 2).',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Clear separation between grain of fact table and conformed dimensions',
          'Correct use of CTEs and SQL window functions without fan-out joins',
          'Documented ERD and sample output validation',
        ],
      },
      {
        title: 'Task 2: Idempotent Python ETL Pipeline with Data Quality Gates',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Build a Python pipeline that extracts raw JSON/CSV feeds, validates schemas, deduplicates records, writes partitioned Parquet outputs, and logs metrics.',
        instructions:
          '1. Ingest multi-day sample datasets with intentional duplicates, nulls, and malformed timestamps.\n2. Implement deterministic deduplication and quarantine bad rows to a dead-letter file.\n3. Partition clean output by event_date in Parquet format.\n4. Re-running the pipeline for the same date must produce identical results (idempotent).',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Pipeline handles malformed records gracefully without silent data loss',
          'Idempotent partition overwrite / merge strategy verified across repeat runs',
          'Automated unit tests verifying transformation and quality assertions',
        ],
      },
      {
        title: 'Task 3: Orchestrated Medallion Lakehouse Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Architect an end-to-end Bronze -> Silver -> Gold pipeline orchestrated with Airflow or Prefect + PySpark/DuckDB powering KPI summary marts.',
        instructions:
          '1. Define Bronze (raw immutable), Silver (cleaned & conformed), and Gold (aggregated KPI marts) stages.\n2. Configure automated DAG dependencies, retries, and SLA logging.\n3. Document data lineage, partition strategy, and cost/performance tuning notes.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Clear Bronze-Silver-Gold separation and lineage documentation',
          'Working DAG / runner script with retry logic and idempotency',
          'Accurate Gold-layer KPI aggregations validated against Silver inputs',
        ],
      },
    ],
    modules: [
      {
        title: 'SQL Mastery & Dimensional Data Modeling',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Understand OLTP vs OLAP workloads, Star Schema modeling, Slowly Changing Dimensions, and analytical SQL.',
        outcomes: [
          'Model grain-accurate fact tables and conformed dimensions',
          'Write readable analytical queries with CTEs and window functions',
        ],
        lessons: [
          {
            title: 'OLTP vs OLAP & Designing Star Schemas',
            summary:
              'Learn why transactional databases and analytics warehouses organize tables differently and how Star Schemas accelerate BI queries.',
            durationMinutes: 35,
            content: `1. Two Worlds of Data Systems
- OLTP (PostgreSQL, MySQL, MongoDB): Optimized for fast single-row reads/writes, strict normalization (3NF), low-latency transactions.
- OLAP (Snowflake, BigQuery, DuckDB, Redshift): Optimized for scanning millions of rows across fewer columns using columnar compression.

2. Anatomy of a Star Schema
- Fact Table (e.g., fact_sales): Stores measurable numeric events (quantity, revenue, discount) at a clearly defined grain (one row per order line item).
- Dimension Tables (dim_customer, dim_product, dim_date): Store descriptive attributes used to filter and group metrics.

3. Slowly Changing Dimensions (SCD Type 2)
When a customer changes city or tier, preserve historical accuracy by adding valid_from, valid_to, and is_current columns instead of overwriting history.`,
            resources: [
              { label: 'PostgreSQL Window Functions Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial-window.html', type: 'Link' },
              { label: 'Dimensional Modeling Overview (dbt)', url: 'https://docs.getdbt.com/terms/dimensional-modeling', type: 'Document' },
            ],
            quiz: {
              title: 'Data Modeling Assessment',
              passingScore: 70,
              questions: [
                {
                  question: 'What defines the "grain" of a fact table?',
                  options: [
                    'The physical disk size in gigabytes',
                    'Exactly what a single row in the fact table represents (e.g., one order line item)',
                    'The number of SQL indexes',
                    'The compression codec used on Parquet files',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Declaring the exact grain prevents double-counting when joining dimensions.',
                },
                {
                  question: 'Which SCD strategy preserves historical attribute values by inserting a new versioned row with effective dates?',
                  options: ['SCD Type 0', 'SCD Type 1 (Overwrite)', 'SCD Type 2 (History Tracking)', 'SCD Delete'],
                  correctOptionIndex: 2,
                  explanation: 'SCD Type 2 keeps full auditability across time using valid_from / valid_to / is_current.',
                },
                {
                  question: 'Why are analytical warehouses usually columnar rather than row-oriented?',
                  options: [
                    'Columnar storage lets queries read only needed columns and achieves much higher compression',
                    'Columnar engines do not support WHERE clauses',
                    'Row-oriented databases cannot store integers',
                    'Columnar files cannot be partitioned',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Reading only queried columns avoids scanning unused attributes across millions of records.',
                },
              ],
            },
          },
          {
            title: 'Advanced Analytical SQL: CTEs, Window Functions & Query Plans',
            summary:
              'Solve cohort retention, running totals, deduplication, and top-N-per-group problems cleanly in SQL.',
            durationMinutes: 40,
            content: `1. Common Table Expressions (CTEs)
Break complex transformations into named, readable steps using WITH step_name AS (...).

2. Essential Window Functions
- ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC): Cleanly deduplicate latest record per key.
- SUM(amount) OVER (PARTITION BY month ORDER BY day): Compute cumulative revenue trends without collapsing rows.
- LAG() / LEAD(): Compare current period metrics against prior periods.

3. Reading EXPLAIN ANALYZE
Inspect sequential scans vs index scans, join strategies (hash vs nested loop), and memory spills before promoting SQL to production.`,
            resources: [
              { label: 'DuckDB Analytical SQL Guide', url: 'https://duckdb.org/docs/sql/introduction', type: 'Link' },
            ],
            quiz: {
              title: 'Analytical SQL Check',
              passingScore: 70,
              questions: [
                {
                  question: 'Which window function is ideal for keeping only the single latest event when two rows have identical timestamps?',
                  options: [
                    'AVG() OVER (...)',
                    'ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated_at DESC)',
                    'COUNT(*) GROUP BY id',
                    'SUM() OVER (...)',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'ROW_NUMBER assigns unique sequential integers 1, 2, 3... even on ties, making WHERE rn = 1 deterministic.',
                },
                {
                  question: 'Unlike GROUP BY, what happens to the input row count after applying a window function?',
                  options: [
                    'Rows are collapsed to one row per group',
                    'All input rows are preserved while adding computed values alongside each row',
                    'Duplicate rows are automatically deleted',
                    'Only the top 10 rows remain',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Window functions compute aggregates across a window frame without collapsing individual rows.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Python ETL Pipelines, File Formats & Data Quality',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Build resilient ingestion scripts using Python, Pandas/Polars, Parquet, and explicit quality assertions.',
        outcomes: [
          'Build idempotent batch pipelines with incremental watermarks',
          'Enforce schema contracts and quarantine invalid records',
        ],
        lessons: [
          {
            title: 'Ingestion Patterns: Incremental Loads, Checkpoints & Idempotency',
            summary:
              'Avoid full-table reloads and ensure re-running a failed pipeline never creates duplicate rows.',
            durationMinutes: 35,
            content: `1. Why Idempotency Is Non-Negotiable in Data Engineering
Pipelines will be retried due to network blips or worker restarts. An idempotent job produces the exact same output state whether run once or five times.

2. Practical Idempotency Techniques
- Partition Overwrite: Overwrite only target_date=2026-12-11/ rather than appending blindly.
- MERGE / UPSERT: Match on deterministic primary key before inserting or updating.
- High-Watermark Tracking: Store last processed updated_at timestamp reliably after commit.

3. JSON & CSV vs Parquet
Always convert raw CSV/JSON landing files into typed, snappy-compressed Parquet in the Silver layer to enforce column types and cut storage 5x-10x.`,
            resources: [
              { label: 'Apache Parquet Format Overview', url: 'https://parquet.apache.org/docs/overview/', type: 'Link' },
              { label: 'Pandas User Guide', url: 'https://pandas.pydata.org/docs/user_guide/index.html', type: 'Document' },
            ],
            quiz: {
              title: 'ETL Engineering Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What does an "idempotent" ETL pipeline guarantee?',
                  options: [
                    'It skips all data validation checks',
                    'Running the job multiple times for the same input/window yields the exact same final state without duplicates',
                    'It runs only once per year',
                    'It stores everything in unencrypted CSV files',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Idempotency makes retries safe and predictable in production pipelines.',
                },
                {
                  question: 'Why convert raw JSON/CSV data into Parquet early in the pipeline?',
                  options: [
                    'Parquet preserves explicit data types, compresses efficiently, and enables column pruning',
                    'Parquet files open directly inside Notepad',
                    'Parquet removes all timestamps automatically',
                    'JSON cannot represent nested objects',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Parquet stores schema metadata and columnar blocks for fast analytical scans.',
                },
              ],
            },
          },
          {
            title: 'Data Quality Contracts, Schema Drift & Dead-Letter Queues',
            summary:
              'Catch bad upstream data before broken dashboards reach leadership.',
            durationMinutes: 30,
            content: `1. Five Core Data Quality Dimensions
- Completeness (non-null critical keys)
- Uniqueness (no duplicate primary IDs)
- Validity (enums, numeric ranges, email/date formats)
- Timeliness (freshness SLA met)
- Consistency (referential integrity across joins)

2. Fail Fast vs Quarantine (Dead-Letter Table)
For critical schema breaks (missing required columns), fail loudly and alert. For isolated bad rows, route invalid records with failure reasons into a quarantine table so healthy records keep flowing while engineers inspect anomalies.`,
            resources: [
              { label: 'Great Expectations Concepts', url: 'https://docs.greatexpectations.io/docs/home', type: 'Link' },
            ],
            quiz: {
              title: 'Data Quality Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the purpose of a quarantine / dead-letter table in an ETL job?',
                  options: [
                    'Deleting valid customer orders',
                    'Isolating malformed rows along with validation errors so good data is not blocked and engineers can debug failures',
                    'Replacing SQL indexes',
                    'Compressing image thumbnails',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Quarantining keeps pipelines resilient while preserving auditability of rejected rows.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Distributed Processing with PySpark & Lakehouse Design',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Scale transformations past single-machine RAM with Spark partitioning, shuffles, and Bronze-Silver-Gold layers.',
        outcomes: [
          'Understand Spark lazy evaluation, stages, and shuffle optimization',
          'Structure Bronze, Silver, and Gold lakehouse tables cleanly',
        ],
        lessons: [
          {
            title: 'Spark Architecture: Transformations, Actions & Avoiding Skew',
            summary:
              'Master how PySpark builds logical execution plans and why minimizing shuffles speeds up jobs 10x.',
            durationMinutes: 40,
            content: `1. Lazy Evaluation & DAG Execution
Transformations (.filter, .select, .withColumn) build an execution plan without touching data until an Action (.count, .write.parquet) runs. Catalyst optimizes predicate pushdown automatically.

2. Wide vs Narrow Transformations
- Narrow (map, filter): No network shuffle needed.
- Wide (groupBy, join): Triggers data shuffle across executors.

3. Optimizing Joins & Partitioning
Use broadcast joins when joining a huge fact table with a small dimension (<100MB). Avoid over-partitioning into thousands of tiny files ("small files problem").`,
            resources: [
              { label: 'PySpark Official Quickstart', url: 'https://spark.apache.org/docs/latest/api/python/getting_started/index.html', type: 'Link' },
            ],
            quiz: {
              title: 'PySpark Concepts Check',
              passingScore: 70,
              questions: [
                {
                  question: 'When joining a 500 GB fact table with a 5 MB lookup table in Spark, which optimization removes the massive fact-table shuffle?',
                  options: [
                    'Saving everything as a single CSV file',
                    'Broadcasting the small 5 MB lookup table to all executors (Broadcast Hash Join)',
                    'Using collect() on the 500 GB fact table',
                    'Disabling Catalyst optimizer',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Broadcast joins replicate the small table to each executor so the large table stays local.',
                },
                {
                  question: 'Why does "lazy evaluation" help Spark performance?',
                  options: [
                    'It skips writing output files',
                    'Spark inspects the entire transformation chain first to push filters down and eliminate unused columns before execution',
                    'It slows down driver CPU usage',
                    'It converts Python into CSS',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Catalyst optimizes the full logical plan prior to triggering any physical cluster stages.',
                },
              ],
            },
          },
          {
            title: 'Medallion Architecture: Bronze, Silver & Gold Data Layers',
            summary:
              'Organize cloud lakehouses clearly so raw history, clean tables, and business marts stay cleanly separated.',
            durationMinutes: 30,
            content: `1. Bronze (Raw Ingestion Zone)
Exact append-only copy of source payloads + ingestion metadata (_ingested_at, _source_file). Never lose raw evidence.

2. Silver (Validated & Conformed Zone)
Deduplicated, typed, standardized timestamps (UTC), enriched joins, and quality-checked Parquet/Delta/Iceberg tables.

3. Gold (Consumption / BI Marts)
Business-ready aggregate tables tailored for analytics dashboards, ML feature stores, and executive KPIs.`,
            resources: [
              { label: 'Medallion Architecture Explained', url: 'https://www.databricks.com/glossary/medallion-architecture', type: 'Link' },
            ],
            quiz: {
              title: 'Medallion Lakehouse Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which layer in Medallion Architecture preserves unmodified raw ingestion payloads for replayability?',
                  options: ['Gold', 'Silver', 'Bronze', 'Presentation View'],
                  correctOptionIndex: 2,
                  explanation: 'The Bronze layer retains raw immutable source records so Silver/Gold can always be recomputed.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Workflow Orchestration, Airflow DAGs & Cloud Warehouses',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Schedule reliable multi-step pipelines with retries, backfills, alerting, and warehouse cost governance.',
        outcomes: [
          'Author clean Airflow DAGs with idempotent tasks and retries',
          'Monitor pipeline SLAs and control warehouse compute costs',
        ],
        lessons: [
          {
            title: 'Apache Airflow DAGs, Scheduling, Retries & Backfills',
            summary:
              'Turn standalone scripts into observable, self-healing scheduled data workflows.',
            durationMinutes: 35,
            content: `1. What Makes a Good Airflow Task
- Atomic: Performs one clear step (extract, validate, load).
- Idempotent: Safe to retry or backfill for any logical execution date ({{ ds }}).
- Thin Operator Logic: Offload heavy compute to Spark/SQL/Containers rather than running giant loops inside the Airflow scheduler process.

2. Backfilling Historical Partitions
Use Airflow logical dates (ds / data_interval_start) so historical re-runs process exact bounded windows cleanly.`,
            resources: [
              { label: 'Apache Airflow Core Concepts', url: 'https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/index.html', type: 'Link' },
            ],
            quiz: {
              title: 'Orchestration Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should Airflow tasks parameterize queries using the logical execution interval (ds) instead of NOW()?',
                  options: [
                    'Because NOW() throws syntax errors in Python',
                    'Using the logical date makes historical backfills deterministic and repeatable',
                    'Airflow disables system clocks',
                    'It compresses SQL strings',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Parameterized execution windows let engineers safely re-run or backfill past dates.',
                },
              ],
            },
          },
          {
            title: 'Warehouse Partitioning, Clustering & Production Observability',
            summary:
              'Keep cloud analytics bills predictable and trace data lineage from source to dashboard.',
            durationMinutes: 30,
            content: `1. Partitioning & Clustering
Partition large time-series tables by event_date and cluster frequently filtered keys (customer_id, region) so BI queries prune 95%+ of bytes scanned.

2. Pipeline Observability
Track four signals on every run: row counts in vs out, execution duration, schema check status, and freshness timestamp.`,
            resources: [
              { label: 'dbt Best Practices Guide', url: 'https://docs.getdbt.com/best-practices', type: 'Link' },
            ],
            quiz: {
              title: 'Warehouse Optimization Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the primary benefit of partitioning a multi-terabyte event table by date?',
                  options: [
                    'Allows queries filtering a date range to skip reading unrelated partitions, cutting both latency and scan cost',
                    'Removes the need for primary keys',
                    'Automatically backs up GitHub repositories',
                    'Disables table permissions',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Partition pruning avoids scanning irrelevant historical folders/blocks.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-CE-101',
    title: 'Cloud Engineering, Containers & DevOps Track',
    category: 'Cloud Engineering',
    level: 'Intermediate',
    estimatedHours: 44,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Cloud Engineering', 'Cloud Engineer', 'Cloud Computing', 'DevOps', 'AWS', 'Microsoft Azure'],
    description:
      'Comprehensive Cloud Engineering internship track covering Linux & networking fundamentals, cloud IAM & VPC security, Docker containers, Kubernetes orchestration, Terraform Infrastructure as Code, and CI/CD automation.',
    objectives: [
      'Configure Linux servers, DNS routing, TLS certificates, and segmented VPC subnets reliably',
      'Apply least-privilege IAM policies, secure storage buckets, and managed secrets handling',
      'Package applications into multi-stage Docker images and understand Kubernetes workloads',
      'Automate reproducible cloud infrastructure with Terraform and CI/CD pipelines with monitoring',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: VPC Network Blueprint & Least-Privilege IAM Policy Pack',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Design a secure multi-tier cloud network architecture (public/private subnets, NAT, security groups) paired with JSON least-privilege IAM policies.',
        instructions:
          '1. Draw a clear network architecture diagram showing public load balancers, private app tier, and isolated DB subnet.\n2. Author IAM policy JSON documents for a ReadOnlyAuditor role and CI/CD Deployer role with scoped permissions.\n3. Document firewall/ingress rules enforcing port minimization (HTTPS 443 only publicly).',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Database tier placed strictly in private non-routable subnets',
          'No wildcard "*" admin permissions in scoped service IAM policies',
          'Clear ingress/egress security group rules and CIDR sizing',
        ],
      },
      {
        title: 'Task 2: Multi-Stage Docker Containerization & Compose Stack',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Write optimized multi-stage Dockerfiles for a web app + API + healthchecks, running securely as non-root users via Docker Compose.',
        instructions:
          '1. Create multi-stage Dockerfiles minimizing final image size using alpine/slim runtime stages.\n2. Run application processes as non-root user and exclude secrets via .dockerignore.\n3. Add HEALTHCHECK directives and wire services cleanly with compose networking.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Multi-stage build visibly reduces final image footprint',
          'Non-root container user configured in final runtime stage',
          'Health checks and environment variable injection work without baked secrets',
        ],
      },
      {
        title: 'Task 3: Terraform IaC Stack & GitHub Actions CI/CD Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Provision modular cloud resources via Terraform (variables, remote state config, outputs) integrated with an automated CI pipeline.',
        instructions:
          '1. Structure Terraform modules (main.tf, variables.tf, outputs.tf) passes terraform fmt & validate.\n2. Configure a GitHub Actions workflow running lint, tests, container build, and terraform plan on PRs.\n3. Include operational runbook covering rollback, log inspection, and budget alerts.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Clean parameterized Terraform code without hardcoded credentials',
          'Working CI workflow running automated checks on every commit',
          'Thoughtful observability, alerting, and rollback documentation',
        ],
      },
    ],
    modules: [
      {
        title: 'Linux, Cloud Networking, DNS & TLS Foundations',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Build solid infrastructure intuition across Linux processes, CIDR networking, VPC subnets, DNS records, and HTTPS/TLS.',
        outcomes: [
          'Calculate VPC CIDR blocks, public vs private subnets, and route tables',
          'Troubleshoot DNS resolution, HTTP headers, and TLS handshakes',
        ],
        lessons: [
          {
            title: 'Linux Essentials, Ports & Process Troubleshooting',
            summary:
              'Master everyday cloud server diagnostics: systemd services, permissions, disk/memory inspection, and listening sockets.',
            durationMinutes: 35,
            content: `1. Essential Cloud Troubleshooting Commands
- ss -tulpn: Inspect listening TCP/UDP ports and bound processes.
- df -h / free -m: Check disk saturation and memory pressure before outages happen.
- journalctl -u service_name: Tail structured service logs cleanly.

2. Principle of Least Privilege in Linux Filesystems
Understand chmod permissions (600 for private SSH/TLS keys, 755 for executables), service accounts, and avoiding root execution for web processes.`,
            resources: [
              { label: 'Linux Journey Interactive Guide', url: 'https://linuxjourney.com/', type: 'Link' },
            ],
            quiz: {
              title: 'Linux & Networking Fundamentals Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which command lists currently listening network ports and the processes bound to them on Linux?',
                  options: ['chmod -R 777', 'ss -tulpn', 'mkdir -p', 'tar -xzf'],
                  correctOptionIndex: 1,
                  explanation: 'ss -tulpn inspects active TCP/UDP listening sockets and associated PIDs.',
                },
                {
                  question: 'What permission mode should a private SSH key file typically use?',
                  options: ['777 (world writable)', '600 (owner read/write only)', '444 (world readable)', '111'],
                  correctOptionIndex: 1,
                  explanation: 'Private keys must never be readable by group or other users; OpenSSH rejects overly permissive keys.',
                },
              ],
            },
          },
          {
            title: 'VPCs, Public vs Private Subnets, DNS & HTTPS/TLS',
            summary:
              'Design segmented cloud networks that keep databases unreachable from the public internet.',
            durationMinutes: 40,
            content: `1. Three-Tier Cloud Network Segmentation
- Public Subnets: Host Load Balancers / Reverse Proxies with routes to an Internet Gateway.
- Private Application Subnets: Host containers/APIs reaching outbound internet only through NAT Gateway if required.
- Isolated Database Subnets: Allow inbound traffic strictly from application Security Groups on database ports (e.g., 27017 / 5432), never 0.0.0.0/0.

2. DNS & TLS Verification
Understand A, AAAA, CNAME, and TXT verification records, and why end-to-end TLS encryption protects credentials and session tokens in transit.`,
            resources: [
              { label: 'Cloudflare Learning: What Is DNS?', url: 'https://www.cloudflare.com/learning/dns/what-is-dns/', type: 'Link' },
              { label: 'AWS VPC Core Concepts', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html', type: 'Document' },
            ],
            quiz: {
              title: 'Cloud Networking Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should managed production databases never allow inbound access from 0.0.0.0/0?',
                  options: [
                    '0.0.0.0/0 slows down SQL joins',
                    'Opening to all public IPs exposes the database port to global credential-stuffing and zero-day attacks',
                    'Cloud providers disallow private subnets',
                    'TLS disables itself on 0.0.0.0/0',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Databases should accept traffic only from trusted security groups, VPC peering, or explicit allowlists.',
                },
                {
                  question: 'Which DNS record type maps a subdomain alias like interns.example.com to another hostname?',
                  options: ['MX', 'CNAME', 'PTR', 'SOA'],
                  correctOptionIndex: 1,
                  explanation: 'CNAME records point a hostname to a canonical target domain name.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Cloud Identity (IAM), Compute, Storage & Secrets Security',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Master IAM roles, least-privilege policies, object storage security, compute autoscaling, and secret managers.',
        outcomes: [
          'Write scoped IAM policies without wildcard abuse',
          'Choose right-sized compute (Functions vs Containers vs VMs) and secure secrets',
        ],
        lessons: [
          {
            title: 'IAM Roles, Least Privilege & Zero-Hardcoded-Secrets Architecture',
            summary:
              'Prevent cloud account compromise using short-lived OIDC/role credentials instead of static long-lived keys.',
            durationMinutes: 35,
            content: `1. IAM Best Practices
- Grant permissions to Roles/Groups rather than individual users.
- Apply Least Privilege: specify exact Actions (e.g., s3:GetObject) and exact Resource ARNs rather than "*".
- Enforce MFA on all human admin accounts.

2. Secrets & Environment Management
Never bake API keys, MongoDB URIs, or SMTP passwords into Docker images or Git history. Inject secrets at runtime via Secret Managers, KMS, or encrypted provider Config Vars.`,
            resources: [
              { label: 'AWS IAM Best Practices', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html', type: 'Link' },
            ],
            quiz: {
              title: 'Cloud IAM & Security Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the safest way for a GitHub Actions workflow to authenticate with cloud providers?',
                  options: [
                    'Committing root access keys into the repository README',
                    'Using short-lived OIDC federation tokens scoped to a specific repo/branch role',
                    'Sharing one personal password across the team',
                    'Embedding keys in Dockerfile ENV instructions',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'OIDC issues temporary scoped credentials per job without storing long-lived static secrets.',
                },
                {
                  question: 'What does Principle of Least Privilege mean in IAM?',
                  options: [
                    'Giving every developer AdministratorAccess for speed',
                    'Granting only the minimum actions on specific resources needed to perform a task',
                    'Disabling all logging',
                    'Deleting all user accounts monthly',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Minimizing blast radius limits damage if any single component or credential is compromised.',
                },
              ],
            },
          },
          {
            title: 'Choosing Compute Models & Object Storage Lifecycle Policies',
            summary:
              'Compare Serverless Functions, Containers, Managed PaaS, and VMs with cost and scaling trade-offs.',
            durationMinutes: 30,
            content: `1. Picking the Right Compute Abstraction
- Serverless Functions: Event-driven APIs, bursty traffic, pay-per-invocation, stateless execution limits.
- Containers (ECS / Cloud Run / Kubernetes): Consistent runtime parity, long-lived connections, portable across clouds.
- Managed VMs: Legacy stateful software requiring low-level OS customization.

2. Object Storage Hygiene
Block public bucket ACLs by default, enable server-side encryption (SSE), and configure lifecycle rules to archive or expire old logs/artifacts automatically.`,
            resources: [
              { label: 'Azure Architecture: Compute Decision Tree', url: 'https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/compute-decision-tree', type: 'Link' },
            ],
            quiz: {
              title: 'Cloud Compute & Storage Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which feature automatically moves infrequently accessed logs to cheaper archival tiers or deletes expired temp files?',
                  options: ['DNS CNAME records', 'Object Storage Lifecycle Rules', 'SSH Port Forwarding', 'CPU Overclocking'],
                  correctOptionIndex: 1,
                  explanation: 'Storage lifecycle policies automate tier transitions and expiration to keep cloud bills lean.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Docker Containers & Kubernetes Orchestration',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Build secure, minimal Docker containers and understand Kubernetes Pods, Deployments, Services, and Probes.',
        outcomes: [
          'Author fast, small multi-stage Dockerfiles running as non-root',
          'Understand Kubernetes reconciliation loops, readiness probes, and rolling updates',
        ],
        lessons: [
          {
            title: 'Multi-Stage Dockerfiles, Layer Caching & Container Hardening',
            summary:
              'Cut container image size from 1 GB down to <150 MB while removing compilers and build secrets.',
            durationMinutes: 35,
            content: `1. Optimizing Layer Cache
Copy package.json and package-lock.json BEFORE copying application source code so "npm ci" is cached whenever only source code changes.

2. Multi-Stage Builds
- Stage 1 (builder): Install devDependencies, compile TypeScript -> dist/.
- Stage 2 (runner): Start fresh from slim/alpine base, install production dependencies only, copy dist/, switch to non-root USER node.`,
            resources: [
              { label: 'Docker Multi-Stage Builds Guide', url: 'https://docs.docker.com/build/building/multi-stage/', type: 'Link' },
            ],
            quiz: {
              title: 'Docker Engineering Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should package.json be copied and installed before COPY . . in a Dockerfile?',
                  options: [
                    'Docker ignores package.json otherwise',
                    'So dependency installation layers stay cached when only application source files are edited',
                    'It skips npm install completely',
                    'It encrypts environment variables',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Ordering rarely-changed files first maximizes Docker build cache hits.',
                },
                {
                  question: 'What security benefit does a multi-stage Dockerfile provide?',
                  options: [
                    'Includes bash, gcc, and build-time secrets in production',
                    'Excludes compilers, build tools, and devDependencies from the final production image',
                    'Exposes port 22 automatically',
                    'Disables healthchecks',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Smaller runtime images shrink attack surface and reduce registry pull latency.',
                },
              ],
            },
          },
          {
            title: 'Kubernetes Fundamentals: Pods, Deployments, Services & Probes',
            summary:
              'Understand declarative cluster orchestration, zero-downtime rollouts, and health probes.',
            durationMinutes: 35,
            content: `1. Core Kubernetes Objects
- Pod: Smallest deployable unit wrapping container(s) + shared network namespace.
- Deployment: Manages ReplicaSets and declarative rolling updates / instant rollbacks.
- Service: Provides stable virtual IP / DNS discovery across ephemeral Pods.

2. Liveness vs Readiness Probes
- Readiness Probe: Tells Kubernetes when a Pod is ready to receive live HTTP traffic (e.g., DB connected).
- Liveness Probe: Restarts a wedged container process that can no longer recover.`,
            resources: [
              { label: 'Kubernetes Basics Tutorial', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', type: 'Link' },
            ],
            quiz: {
              title: 'Kubernetes Concepts Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What happens when a Pod fails its Kubernetes Readiness Probe (while Liveness still passes)?',
                  options: [
                    'The entire cluster shuts down',
                    'Kubernetes removes the Pod from Service endpoints so traffic stops routing to it until it is ready again',
                    'Its persistent disk is wiped',
                    'Its Docker image is rebuilt',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Readiness gates traffic during startup or temporary overload without needlessly killing healthy Pods.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Terraform Infrastructure as Code, CI/CD & Observability',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Manage cloud resources declaratively with Terraform, automate deployments in GitHub Actions, and instrument logs & metrics.',
        outcomes: [
          'Manage remote Terraform state safely with plan/apply workflows',
          'Build automated CI/CD pipelines and actionable SLO observability alerts',
        ],
        lessons: [
          {
            title: 'Declarative Infrastructure with Terraform Modules & State Locking',
            summary:
              'Eliminate manual click-ops drift by defining networks, IAM, and compute cleanly in versioned HCL.',
            durationMinutes: 35,
            content: `1. Why Infrastructure as Code (IaC)?
Manual dashboard clicks lead to snowflake environments and undocumented outage fixes. Terraform creates reproducible staging/production parity tracked in Git PRs.

2. Remote State & Locking
Never commit terraform.tfstate containing sensitive outputs to Git. Store state in encrypted remote backends with state locking so two engineers never corrupt resources concurrently.

3. Safe Workflow
Always run terraform fmt, terraform validate, and review terraform plan output before applying changes.`,
            resources: [
              { label: 'HashiCorp Terraform Tutorials', url: 'https://developer.hashicorp.com/terraform/tutorials', type: 'Link' },
            ],
            quiz: {
              title: 'Terraform & IaC Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must Terraform state use remote storage with locking on engineering teams?',
                  options: [
                    'To store frontend CSS bundles',
                    'To prevent concurrent terraform apply runs from corrupting shared state and to keep state encrypted out of Git',
                    'Because local state does not support variables',
                    'To bypass cloud billing',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'State locking guarantees sequential state mutations across team members and CI runners.',
                },
              ],
            },
          },
          {
            title: 'CI/CD Automation, Logs, Metrics & Incident Response',
            summary:
              'Automate quality gates in CI and instrument Golden Signals for confident production operations.',
            durationMinutes: 30,
            content: `1. Anatomy of a Production CI/CD Pipeline
- On Pull Request: Run typecheck, lint, unit/integration tests, and security/dependency scan.
- On Main Merge: Build versioned immutable artifact, run smoke health check, promote cleanly with rollback readiness.

2. Four Golden Signals of Observability
Monitor Latency (p95/p99), Traffic (requests/sec), Errors (5xx rate), and Saturation (CPU/memory/DB connections), backed by structured JSON logs with correlation request IDs.`,
            resources: [
              { label: 'GitHub Actions Quickstart', url: 'https://docs.github.com/en/actions/quickstart', type: 'Link' },
              { label: 'Google SRE Book: Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/', type: 'Document' },
            ],
            quiz: {
              title: 'CI/CD & Observability Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which four metrics are known as the SRE "Four Golden Signals"?',
                  options: [
                    'HTML, CSS, JS, SQL',
                    'Latency, Traffic, Errors, and Saturation',
                    'CPU Clock, RAM Speed, Fan RPM, Disk Model',
                    'Commits, Stars, Forks, Issues',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Latency, Traffic, Errors, and Saturation provide high-signal visibility into service health.',
                },
              ],
            },
          },
        ],
      },
    ],
  },
];

export async function runSeedCourses(ownerUserId?: mongoose.Types.ObjectId) {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(env.mongodbUri, { dbName: env.mongodbDbName });
  }

  let resolvedOwnerId = ownerUserId;
  if (!resolvedOwnerId) {
    const adminUser =
      (await User.findOne({ role: 'SUPER_ADMIN', isActive: true })) ||
      (await User.findOne({ role: 'ADMIN', isActive: true }));
    if (!adminUser) {
      throw new Error('No SUPER_ADMIN or ADMIN user found to own seeded courses.');
    }
    resolvedOwnerId = adminUser._id;
  }

  const allSeeds = [...COURSE_CATALOG, ...OFFICIAL_DOMAIN_COURSES];
  const summary = await Promise.all(
    allSeeds.map(async (seed) => {
      const programCode = `${seed.code}-PROG`;
      const [, course] = await Promise.all([
        InternshipProgram.findOneAndUpdate(
          { code: programCode },
          {
            title: `${seed.category} Internship Program (${seed.internshipPeriodLabel})`,
            code: programCode,
            description: seed.description,
            technologyDomain: seed.category,
            durationWeeks: seed.durationWeeks,
            durationLabel: seed.internshipPeriodLabel,
            mode: 'Remote',
            objectives: seed.objectives,
            isActive: true,
            createdBy: resolvedOwnerId,
          },
          { upsert: true, new: true }
        ),
        Course.findOneAndUpdate(
          { code: seed.code },
          {
            title: seed.title,
            code: seed.code,
            category: seed.category,
            description: seed.description,
            objectives: seed.objectives,
            level: seed.level,
            estimatedHours: seed.estimatedHours,
            durationWeeks: seed.durationWeeks,
            internshipPeriodLabel: seed.internshipPeriodLabel,
            targetDomains: seed.targetDomains,
            autoAssignOnInternCreate: true,
            taskBlueprints: seed.taskBlueprints,
            isPublished: true,
            publishedAt: new Date(),
            createdBy: resolvedOwnerId,
          },
          { upsert: true, new: true }
        ),
      ]);

      let totalLessons = 0;
      let totalQuizQuestions = 0;

      await Promise.all(
        seed.modules.map(async (mSeed, mIdx) => {
          const mod = await Module.findOneAndUpdate(
            { courseId: course._id, orderIndex: mIdx },
            {
              courseId: course._id,
              title: mSeed.title,
              weekLabel: mSeed.weekLabel,
              description: mSeed.description,
              outcomes: mSeed.outcomes,
              orderIndex: mIdx,
            },
            { upsert: true, new: true }
          );

          await Promise.all(
            mSeed.lessons.map(async (lSeed, lIdx) => {
              totalLessons += 1;
              totalQuizQuestions += lSeed.quiz.questions.length;
              const enrichment = getLessonEnrichment(course.code, lSeed.title, seed.category);

              await Lesson.findOneAndUpdate(
                { courseId: course._id, moduleId: mod._id, orderIndex: lIdx },
                {
                  courseId: course._id,
                  moduleId: mod._id,
                  title: lSeed.title,
                  summary: lSeed.summary,
                  plainEnglishSummary: lSeed.plainEnglishSummary || enrichment.plainEnglishSummary,
                  keyTakeaways: lSeed.keyTakeaways?.length ? lSeed.keyTakeaways : enrichment.keyTakeaways,
                  ...(lSeed.codeExample || enrichment.codeExample
                    ? { codeExample: lSeed.codeExample || enrichment.codeExample }
                    : { $unset: { codeExample: 1 } }),
                  practiceTask: lSeed.practiceTask || enrichment.practiceTask,
                  videoUrl: lSeed.videoUrl || enrichment.videoUrl,
                  content: lSeed.content,
                  durationMinutes: lSeed.durationMinutes,
                  orderIndex: lIdx,
                  resources: lSeed.resources,
                  quiz: lSeed.quiz,
                  isPublished: true,
                },
                { upsert: true, new: true }
              );
            })
          );
        })
      );

      return {
        code: course.code,
        title: course.title,
        modules: seed.modules.length,
        lessons: totalLessons,
        quizQuestions: totalQuizQuestions,
        tasks: seed.taskBlueprints.length,
      };
    })
  );

  await Course.updateMany(
    { durationWeeks: { $gt: 16 } },
    { $set: { durationWeeks: 16, internshipPeriodLabel: 'Up to 16 Weeks' } }
  );

  // Assign matching published courses & period-scaled tasks to all existing active interns
  const activeInterns = await Intern.find({
    status: { $nin: ['Withdrawn', 'Completed'] },
  });
  const enrollmentCounts = await Promise.all(
    activeInterns.map((intern) => autoAssignMatchingCoursesForIntern(intern, resolvedOwnerId!))
  );
  const autoAssignedLinks = enrollmentCounts.reduce((acc, n) => acc + n, 0);

  return {
    coursesSeeded: summary,
    existingInternsEvaluated: activeInterns.length,
    enrollmentsVerified: autoAssignedLinks,
  };
}

if (require.main === module) {
  runSeedCourses()
    .then(async (res) => {
      console.log(JSON.stringify(res, null, 2));
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Failed to seed courses:', err);
      await mongoose.disconnect();
      process.exit(1);
    });
}
