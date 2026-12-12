import type { LessonEnrichment } from './lessonEnrichments';

export const CORE_LESSON_ENRICHMENTS: Record<string, LessonEnrichment> = {
  // ===== EDS-FS-101: Full Stack Web Engineering Track =====
  'EDS-FS-101::Component Architecture, TypeScript Props & Responsive Tailwind Layouts': {
    videoUrl: 'https://www.youtube.com/watch?v=bMknfKXIFA8',
    plainEnglishSummary:
      'Think of a React page like building with LEGO bricks instead of sculpting one giant block of clay. Each brick (Component) handles one job, TypeScript acts like a shape checker so two bricks cannot snap together if data is missing, and Tailwind ensures the layout fits smoothly on both a 360px phone and a 1440px laptop.',
    keyTakeaways: [
      'Split pages into reusable UI primitives (Badge, Modal, EmptyState) and focused feature panels.',
      'Type every component prop and API response explicitly with TypeScript interfaces.',
      'Always handle four UI states intentionally: Loading, Empty, Error, and Data Ready.',
    ],
    codeExample: {
      title: 'Typed Responsive StatCard Component',
      language: 'tsx',
      code: `interface CardProps {
  title: string;
  count: number;
  tone?: 'info' | 'success';
}

export function MetricCard({ title, count, tone = 'info' }: CardProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <p className="text-xs text-slate-400">{title}</p>
      <p className={tone === 'success' ? 'text-2xl font-bold text-emerald-400' : 'text-2xl font-bold text-white'}>
        {count}
      </p>
    </div>
  );
}`,
      explanation:
        'If a teammate forgets to pass `title` or passes a string for `count`, TypeScript catches the mistake immediately in your editor before users ever see a blank screen.',
    },
    practiceTask:
      'Create a small responsive card grid in React using `grid-cols-1 md:grid-cols-3`, add an empty-state message when the list has 0 items, and resize your browser down to 375px width to verify zero horizontal scrolling.',
  },
  'EDS-FS-101::Server State Management with TanStack Query & Form Validation with Zod': {
    videoUrl: 'https://www.youtube.com/watch?v=r8Dg0KVnfMA',
    plainEnglishSummary:
      'Data living on your backend database is different from local UI toggles like "is modal open". TanStack Query automatically fetches, caches, and refreshes server data for you, while Zod acts like an airport security check for forms—making sure invalid emails or short passwords are caught cleanly before sending a request.',
    keyTakeaways: [
      'Use `useQuery` for reading data and `useMutation` + `invalidateQueries` after saving edits.',
      'Never rely solely on disabled buttons; validate form schemas with Zod on both client and server.',
      'Keep UI responsive by showing loading indicators inside submit buttons during mutations.',
    ],
    practiceTask:
      'Build a 3-field form (Name, Email, Age >= 18) validated with a Zod schema, and display helpful field-level messages below each invalid input.',
  },
  'EDS-FS-101::Layered Express Architecture, Error Handling & Request Validation': {
    videoUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
    plainEnglishSummary:
      'Think of an Express backend like a well-run restaurant: Routes are the host who checks where you want to sit, Middleware checks your ID/reservation, Controllers take the order and send back the plate, and Services talk to the kitchen (database). Keeping each layer separate makes bugs easy to spot and fix.',
    keyTakeaways: [
      'Separate Routes -> Middleware -> Controllers -> Models/Services instead of packing logic in one file.',
      'Wrap async handlers and forward errors to a single central error-handling middleware.',
      'Return predictable JSON status codes (400 validation, 401 unauthenticated, 403 forbidden, 404 missing).',
    ],
    codeExample: {
      title: 'Clean Zod Validation Middleware Pattern',
      language: 'ts',
      code: `const createTaskSchema = z.object({
  title: z.string().min(3, 'Title needs at least 3 characters'),
  maxMarks: z.number().int().min(1).max(100),
});

export function validateBody(schema: z.ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, errors: parsed.error.flatten() });
    }
    req.body = parsed.data;
    next();
  };
}`,
      explanation:
        'Validating every request before it hits your controller guarantees malicious or malformed fields never touch your database.',
    },
    practiceTask:
      'Write an Express POST `/items` route protected by a Zod schema that returns HTTP 400 with readable field errors when `title` is empty.',
  },
  'EDS-FS-101::Authentication, bcrypt Hashing & Role-Based Access Control (RBAC)': {
    videoUrl: 'https://www.youtube.com/watch?v=7Q17ubqLfaM',
    plainEnglishSummary:
      'Authentication proves who you are (like showing a passport), while Authorization checks what doors you may open (a Student cannot enter the Admin vault). Passwords are never saved in readable text—we turn them into a one-way scrambled fingerprint with bcrypt, and issue a signed JWT badge for subsequent requests.',
    keyTakeaways: [
      'Always hash passwords using bcrypt with a cost factor (e.g. 10–12 rounds) before saving.',
      'Enforce role permissions AND record ownership checks on every backend API endpoint.',
      'Never trust client-sent role claims; read identity and role strictly from verified JWT payloads.',
    ],
    practiceTask:
      'Write a small Node script using `bcryptjs` to hash a test password, compare it against both the right password and a wrong password, and inspect the resulting hash format.',
  },
  'EDS-FS-101::Mongoose Schema Design, Indexing & Aggregations': {
    videoUrl: 'https://www.youtube.com/watch?v=ofme2o29ngU',
    plainEnglishSummary:
      'Without a database index, MongoDB reads every single document one by one (like flipping through a 1,000-page book page by page to find one quote). Adding an index is like adding a sorted table of contents at the front so queries finish in milliseconds even as data grows.',
    keyTakeaways: [
      'Use `ObjectId` references cleanly instead of copying duplicate user data into every collection.',
      'Add `unique` and compound indexes on fields you frequently filter or sort by (`internId`, `email`).',
      'Use MongoDB `$match` -> `$group` aggregation pipelines for live dashboard analytics.',
    ],
    practiceTask:
      'Model two related Mongoose schemas (`Author` and `Article` referencing `authorId`), add an index on `{ authorId: 1, createdAt: -1 }`, and run a `$group` count per author.',
  },
  'EDS-FS-101::Real-Time Metric Calculation & Binary File Storage (GridFS)': {
    videoUrl: 'https://www.youtube.com/watch?v=-0exw-9YJBo',
    plainEnglishSummary:
      'MongoDB GridFS splits files (like offer letters and certificates) into small chunks so you can store PDFs safely without paying for separate cloud buckets. Always protect file download routes behind auth + ownership checks so Student A can never download Student B’s offer letter.',
    keyTakeaways: [
      'Compute progress percentages dynamically on the server from actual completed lessons and quizzes.',
      'Validate file MIME type and size limits before streaming uploads into GridFS.',
      'Keep private PDFs behind authenticated download endpoints that verify owner or Admin role.',
    ],
    practiceTask:
      'Trace how lesson completion recalculates `progressPercentage = Math.round((completed / total) * 100)` when a course has 8 lessons and 3 are completed.',
  },
  'EDS-FS-101::End-to-End API Testing with Vitest & Supertest': {
    videoUrl: 'https://www.youtube.com/watch?v=7r4xVDI2vho',
    plainEnglishSummary:
      'Manual clicking misses bugs as apps grow. Supertest lets automated tests send real HTTP requests (login, forbidden access, create item, submit assignment) to your Express app in milliseconds and prove your authorization and business rules actually work.',
    keyTakeaways: [
      'Test happy paths AND failure paths (invalid password 401, wrong role 403, missing ID 404).',
      'Isolate tests against a dedicated test database (`elite_intern_portal_test`)—never touch production.',
      'Verify ownership isolation directly by trying to read another student’s record with Student 2’s token.',
    ],
    practiceTask:
      'Write two Supertest assertions: one checking `/api/health` returns HTTP 200, and one checking an unauthenticated request to `/api/courses` returns HTTP 401.',
  },
  'EDS-FS-101::Multi-Service Deployment, Health Checks & Production Monitoring': {
    videoUrl: 'https://www.youtube.com/watch?v=R8_veQiYBjI',
    plainEnglishSummary:
      'Shipping code to production means users open URLs directly (`/student/courses` or `/api/health`), and secrets live in hosting environment variables—never in Git. A `/api/health` endpoint verifies both your Node server AND database connection are alive right after deploy.',
    keyTakeaways: [
      'Reuse a cached MongoDB connection across serverless invocations to avoid exhausting connection pools.',
      'Configure SPA fallback rewrites so refreshing nested React Router URLs works cleanly.',
      'Smoke-test `/api/health` and login immediately after every deployment.',
    ],
    practiceTask:
      'Create a 5-point post-deployment smoke checklist covering health status, HTTPS domain canonicalization, auth login, and protected sub-route refresh.',
  },

  // ===== EDS-DE-101: Data Engineering & Modern ETL Pipelines =====
  'EDS-DE-101::OLTP vs OLAP & Designing Star Schemas': {
    videoUrl: 'https://www.youtube.com/watch?v=ztHopE5Wnpc',
    plainEnglishSummary:
      'An app database (OLTP) is tuned to insert one order quickly; an analytics warehouse (OLAP) is tuned to sum 10 million orders for a monthly chart. A Star Schema puts numeric events in a central Fact table (`fact_orders`) surrounded by descriptive lookup tables (`dim_customers`, `dim_date`).',
    keyTakeaways: [
      'OLTP favors normalized writes for live transactions; OLAP favors Star Schemas for fast analytics reads.',
      'Keep numeric measurements in Fact tables and descriptive attributes (country, category) in Dimensions.',
      'Preserve historical snapshots safely with Slowly Changing Dimensions (Type 2 start/end dates).',
    ],
    practiceTask:
      'Sketch a Star Schema on paper for a food-delivery app: list 4 numeric metrics for `fact_deliveries` and 3 Dimension tables (`dim_customer`, `dim_restaurant`, `dim_time`).',
  },
  'EDS-DE-101::Advanced Analytical SQL: CTEs, Window Functions & Query Plans': {
    videoUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
    plainEnglishSummary:
      'Normal `GROUP BY` collapses 100 rows into 1 summary row. SQL Window Functions (`OVER (PARTITION BY ...)`) let you compute rankings, running totals, and 7-day moving averages WITHOUT losing individual transaction rows.',
    keyTakeaways: [
      'Use Common Table Expressions (`WITH ... AS`) to break giant nested queries into readable named steps.',
      'Use `ROW_NUMBER()`, `RANK()`, and `SUM() OVER (PARTITION BY ...)` for rankings and running totals.',
      'Filter `WHERE` conditions before heavy joins so the database processes fewer rows.',
    ],
    codeExample: {
      title: 'Top 3 Products per Category Using CTE + Window Function',
      language: 'sql',
      code: `WITH ranked_sales AS (
  SELECT
    category,
    product_name,
    SUM(revenue) AS total_revenue,
    DENSE_RANK() OVER (PARTITION BY category ORDER BY SUM(revenue) DESC) AS rnk
  FROM orders
  GROUP BY category, product_name
)
SELECT category, product_name, total_revenue
FROM ranked_sales
WHERE rnk <= 3;`,
      explanation:
        'First we total revenue per product inside the CTE, rank products inside each `category` partition, and then keep only the top 3.',
    },
    practiceTask:
      'Write a SQL query using `LAG(revenue) OVER (ORDER BY month)` to calculate month-over-month revenue growth.',
  },
  'EDS-DE-101::Ingestion Patterns: Incremental Loads, Checkpoints & Idempotency': {
    videoUrl: 'https://www.youtube.com/watch?v=r-uOLxNrNk8',
    plainEnglishSummary:
      'Imagine a pipeline crashes halfway and restarts. An idempotent pipeline means running the same job twice produces the exact same clean data—zero duplicate orders! Instead of reloading years of data every night, incremental loads only pull rows updated since the last checkpoint.',
    keyTakeaways: [
      'Track high-watermark timestamps or partition dates so jobs fetch only new/changed data.',
      'Design upserts (`MERGE`) or partition overwrites so re-running a failed job never creates duplicates.',
      'Use columnar formats like Parquet for analytical storage because they compress cleanly and skip unread columns.',
    ],
    practiceTask:
      'Write a Python function that reads a JSON state checkpoint `{ "last_updated_at": ... }`, processes only newer rows, and updates the checkpoint only after writing output.',
  },
  'EDS-DE-101::Data Quality Contracts, Schema Drift & Dead-Letter Queues': {
    videoUrl: 'https://www.youtube.com/watch?v=2uvysYbKdjM',
    plainEnglishSummary:
      'Bad upstream data (like a negative price or broken date) silently poisons executive dashboards if not caught at the door. Data quality contracts inspect incoming batches upfront and route invalid records to a Dead-Letter Queue (quarantine) so clean records keep moving while bad rows get fixed.',
    keyTakeaways: [
      'Validate null counts, primary-key uniqueness, value ranges, and fresh timestamps automatically.',
      'Quarantine invalid rows with failure reasons instead of silently dropping them or halting good batches.',
      'Alert engineering owners early when upstream producers rename or remove columns (schema drift).',
    ],
    practiceTask:
      'Write 4 Pandera or plain-Python validation checks on a CSV DataFrame (`order_id` unique, `amount > 0`, valid `status`, non-null `customer_id`).',
  },
  'EDS-DE-101::Spark Architecture: Transformations, Actions & Avoiding Skew': {
    videoUrl: 'https://www.youtube.com/watch?v=_C8kWso4ne4',
    plainEnglishSummary:
      'Apache Spark acts like a project manager splitting huge datasets across dozens of computers at once. Spark stays lazy—planning optimizations on transformations (`filter`, `select`) until you call an action (`write`, `count`). Big slowdowns usually come from moving too much data across the network (shuffle) or one worker getting stuck with 90% of the data (skew).',
    keyTakeaways: [
      'Transformations are lazy recipes; Actions execute the physical plan.',
      'Filter early and project only needed columns to shrink shuffle size.',
      'Use broadcast joins when joining a huge Fact table with a small Dimension lookup table.',
    ],
    practiceTask:
      'Draw the execution stages for `df.filter("country = \'IN\'").groupBy("city").count()` and circle where a network shuffle occurs.',
  },
  'EDS-DE-101::Medallion Architecture: Bronze, Silver & Gold Data Layers': {
    videoUrl: 'https://www.youtube.com/watch?v=r-uOLxNrNk8',
    plainEnglishSummary:
      'Medallion architecture organizes raw lakehouse data just like refining crude ore: Bronze keeps exact raw inputs for replayability, Silver cleans duplicates and fixes data types, and Gold creates trusted, business-ready summary tables for BI tools and ML.',
    keyTakeaways: [
      'Bronze = untouched raw history; never overwrite raw facts you might need to reprocess later.',
      'Silver = deduplicated, typed, and joined core entities.',
      'Gold = aggregated domain KPI tables optimized for dashboards and analysts.',
    ],
    practiceTask:
      'Map raw clickstream JSON events -> Silver cleaned user sessions -> Gold daily active users table.',
  },
  'EDS-DE-101::Apache Airflow DAGs, Scheduling, Retries & Backfills': {
    videoUrl: 'https://www.youtube.com/watch?v=K9AnJ9_ZAXE',
    plainEnglishSummary:
      'An Airflow DAG is simply a chore chart saying "clean data runs ONLY after raw ingestion finishes, and notify on Slack if it fails after 3 retries". Always pass `ds` (the logical execution date) instead of `datetime.now()` so re-running yesterday’s job processes yesterday’s data accurately.',
    keyTakeaways: [
      'Define tasks cleanly as Directed Acyclic Graphs (dependencies with zero circular loops).',
      'Make tasks idempotent and date-parameterized (`ds`) so historical backfills work safely.',
      'Configure `retries`, exponential backoff, and SLA alerts.',
    ],
    practiceTask:
      'Sketch a 4-task Airflow DAG (`extract_api >> validate_raw >> transform_silver >> load_gold`) and annotate retry counts.',
  },
  'EDS-DE-101::Warehouse Partitioning, Clustering & Production Observability': {
    videoUrl: 'https://www.youtube.com/watch?v=7S_tz1z_5bA',
    plainEnglishSummary:
      'Cloud warehouses charge by how much data your query scans. Partitioning by date splits one giant table into labeled daily folders (`2026-12-12`), and clustering sorts keys inside each folder—cutting slow query bills from minutes and dollars down to seconds and cents.',
    keyTakeaways: [
      'Partition large event tables by date/month and cluster by frequent filter IDs (`customer_id`, `tenant_id`).',
      'Track pipeline freshness, row-count anomalies, and job duration metrics in production.',
      'Require `WHERE event_date >= ...` filters on dashboards querying partitioned tables.',
    ],
    practiceTask:
      'Explain why filtering `WHERE YEAR(created_at) = 2026` can defeat partition pruning compared to `WHERE created_at >= \'2026-01-01\'`.',
  },

  // ===== EDS-CE-101: Cloud Engineering, Containers & DevOps Track =====
  'EDS-CE-101::Linux Essentials, Ports & Process Troubleshooting': {
    videoUrl: 'https://www.youtube.com/watch?v=sWbUDq4S6Y8',
    plainEnglishSummary:
      'Nearly every cloud server and container runs Linux. When an API mysteriously stops responding on port 5000, four core Linux tools—checking logs, processes, listening ports, and permissions—let you diagnose the root cause in under two minutes instead of blindly rebooting.',
    keyTakeaways: [
      'Check process logs (`journalctl`), CPU/RAM (`top`/`htop`), disk space (`df -h`), and open ports (`ss -tulpn`).',
      'Remember Linux permission triplets (Owner / Group / Others: Read=4, Write=2, Execute=1).',
      'Keep servers non-root during day-to-day execution for blast-radius safety.',
    ],
    codeExample: {
      title: 'Quick 4-Command Server Triage Playbook',
      language: 'bash',
      code: `df -h                  # Verify disk is not 100% full
free -h                # Inspect RAM & swap pressure
ss -tulpn | grep 5000  # Confirm app is listening on port 5000
tail -n 50 /var/log/app.log`,
      explanation:
        'Almost half of beginner server outages come from full disks, OOM memory crashes, or binding to `127.0.0.1` instead of `0.0.0.0`.',
    },
    practiceTask:
      'Open your terminal, check disk usage (`df -h`), inspect listening ports (`ss -tulpn` or `netstat -an`), and check the current user with `whoami`.',
  },
  'EDS-CE-101::VPCs, Public vs Private Subnets, DNS & HTTPS/TLS': {
    videoUrl: 'https://www.youtube.com/watch?v=Wvf0mBNGjXY',
    plainEnglishSummary:
      'Think of a Cloud VPC like an office building: your Public Subnet is the reception lobby where internet visitors meet the Load Balancer, while your Private Subnet is the locked server room holding your application and database—reachable only internally, never directly from public streets.',
    keyTakeaways: [
      'Place Load Balancers in Public Subnets and Databases strictly in Private Subnets.',
      'TLS/HTTPS encrypts traffic in transit and verifies server identity via signed certificates.',
      'DNS maps readable domains (`www.elitecareerhub.in`) to cloud load balancer endpoints.',
    ],
    practiceTask:
      'Run `nslookup elitecareerhub.in` and draw a diagram showing Browser -> HTTPS Load Balancer (Public Subnet) -> Backend (Private Subnet) -> MongoDB.',
  },
  'EDS-CE-101::IAM Roles, Least Privilege & Zero-Hardcoded-Secrets Architecture': {
    videoUrl: 'https://www.youtube.com/watch?v=NKEFWyqJ5XA',
    plainEnglishSummary:
      'Never paste cloud passwords or API keys directly inside source code or Git! Even a temporary test commit leaks secrets permanently in Git history. Use Least-Privilege IAM roles (granting only the exact storage bucket or action needed) and inject secrets via environment variables or Managed Identities.',
    keyTakeaways: [
      'Grant the minimum permissions required for a task (Least Privilege), never wildcard `*` admin.',
      'Store runtime credentials in Secret Managers / Cloud Config Vars, never in Git.',
      'Prefer short-lived OIDC tokens or Managed Identities over static long-lived access keys.',
    ],
    practiceTask:
      'Inspect `.env.example` in this repository and verify it holds placeholders only while `.env` stays listed in `.gitignore`.',
  },
  'EDS-CE-101::Choosing Compute Models & Object Storage Lifecycle Policies': {
    videoUrl: 'https://www.youtube.com/watch?v=NKEFWyqJ5XA',
    plainEnglishSummary:
      'Should you rent an entire server 24/7 (VM), package an app in a container (App Service / Container Apps), or run tiny functions on demand (Serverless)? Matching workload traffic and startup time saves up to 70% on monthly cloud bills—and lifecycle rules automatically archive old logs to cold storage.',
    keyTakeaways: [
      'Use Serverless/Functions for bursty HTTP APIs, Containers for consistent multi-language apps, VMs only when full OS control is essential.',
      'Store uploads/artifacts in durable Object Storage (S3/Azure Blob), never ephemeral container disks.',
      'Configure storage lifecycle rules to move 90-day objects to cool/archive tiers automatically.',
    ],
    practiceTask:
      'Compare hosting costs and cold-start behavior for a student API receiving 200 requests/day across Serverless Functions vs a 24/7 VM.',
  },
  'EDS-CE-101::Multi-Stage Dockerfiles, Layer Caching & Container Hardening': {
    videoUrl: 'https://www.youtube.com/watch?v=3c-iBn73dDE',
    plainEnglishSummary:
      'A container packages your app and every dependency together so "it works on my machine" becomes "it runs identically everywhere". Multi-stage builds compile code using heavy SDK tools in Stage 1, then copy only the tiny compiled output into Stage 2—cutting image sizes by 5x–10x.',
    keyTakeaways: [
      'Copy `package*.json` before copying source code so Docker reuses cached `npm install` layers.',
      'Always use `.dockerignore` (exclude `node_modules`, `.env`, `.git`).',
      'Switch to a non-root user (`USER node`) in the final runtime image.',
    ],
    codeExample: {
      title: 'Clean Multi-Stage Node + TypeScript Dockerfile',
      language: 'dockerfile',
      code: `FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
USER app
EXPOSE 5000
CMD ["node", "dist/server.js"]`,
      explanation:
        'DevDependencies and raw `.ts` source stay in the builder stage; production only ships compiled JS and runs under non-root `app`.',
    },
    practiceTask:
      'Create a `.dockerignore` file for a Node.js backend listing `node_modules`, `.env`, `dist`, and `.git`.',
  },
  'EDS-CE-101::Kubernetes Fundamentals: Pods, Deployments, Services & Probes': {
    videoUrl: 'https://www.youtube.com/watch?v=X48VuDVv0do',
    plainEnglishSummary:
      'Think of Kubernetes as an air-traffic controller for containers: a Pod wraps your container, a Deployment automatically restarts crashed Pods or scales from 2 to 5 replicas, a Service gives them one stable internal address, and Readiness Probes ensure traffic only hits Pods that finished warming up.',
    keyTakeaways: [
      'Deployments manage desired replica counts and rolling zero-downtime updates.',
      'Liveness probes restart frozen containers; Readiness probes pause traffic until startup finishes.',
      'Always define CPU & Memory `requests` and `limits` so one runaway container cannot starve neighbors.',
    ],
    practiceTask:
      'Compare `readinessProbe` vs `livenessProbe` on `/api/health`: describe what happens if a Pod temporarily loses DB connectivity.',
  },
  'EDS-CE-101::Declarative Infrastructure with Terraform Modules & State Locking': {
    videoUrl: 'https://www.youtube.com/watch?v=SLB_c_ayRMo',
    plainEnglishSummary:
      'Clicking 30 buttons in a cloud dashboard creates "snowflake" servers nobody remembers how to rebuild. Terraform writes infrastructure in readable `.tf` files stored in Git so you can preview (`terraform plan`) every network or database change safely before applying it.',
    keyTakeaways: [
      'Always run `terraform plan` and review diffs carefully before running `terraform apply`.',
      'Store `.tfstate` remotely (e.g., S3 + DynamoDB or Azure Blob) with locking so teammates never collide.',
      'Reuse parameterized Terraform modules across Dev, Staging, and Production.',
    ],
    practiceTask:
      'Outline the variables (`env`, `instance_size`, `region`) needed to make one Terraform module work for both Staging and Production.',
  },
  'EDS-CE-101::CI/CD Automation, Logs, Metrics & Incident Response': {
    videoUrl: 'https://www.youtube.com/watch?v=R8_veQiYBjI',
    plainEnglishSummary:
      'CI/CD automates building, testing, and deploying on every verified commit so human fatigue never ships broken code on Friday evening. Combined with structured JSON logs and golden signals (Latency, Traffic, Errors, Saturation), teams spot and resolve incidents fast.',
    keyTakeaways: [
      'Run lint, typecheck, build, and automated tests automatically in CI before merging PRs.',
      'Log structured JSON (`timestamp`, `requestId`, `statusCode`, `latencyMs`)—never log passwords or tokens.',
      'Focus post-incident reviews on fixing systems and missing safeguards, not blaming individuals.',
    ],
    practiceTask:
      'Sketch a GitHub Actions workflow triggering on `push` to `main` with `typecheck`, `test`, and `build` jobs.',
  },

  // ===== EDS-FE-101: Frontend Engineering =====
  'EDS-FE-101::Semantic HTML5, ARIA Roles & Keyboard Navigation': {
    videoUrl: 'https://www.youtube.com/watch?v=kUMe1FH4CHE',
    plainEnglishSummary:
      'Screen readers and keyboard users cannot see mouse hover effects—they rely on proper HTML tags (`<button>`, `<nav>`, `<main>`, `<label>`) to understand your page. Using semantic tags gives you Tab navigation and Enter activation automatically without extra JavaScript.',
    keyTakeaways: [
      'Always use `<button>` for actions and `<a href>` for links—never clickable `<div>` elements.',
      'Connect every `<input>` to an explicit `<label>` or `aria-label`.',
      'Support keyboard `Escape` closing for modals and keep visible focus outlines intact.',
    ],
    practiceTask:
      'Test any modal or navigation menu on your site using ONLY `Tab`, `Shift+Tab`, `Enter`, and `Escape` without touching your mouse.',
  },
  'EDS-FE-101::Responsive CSS Grid, Flexbox & Tailwind Design Systems': {
    videoUrl: 'https://www.youtube.com/watch?v=ft30zcMlFao',
    plainEnglishSummary:
      'Flexbox arranges items along one row or column (like buttons inside a navbar), while CSS Grid lays out 2D card galleries cleanly. Designing mobile-first with Tailwind means starting with clean vertical stacking and widening columns at `md:` and `lg:` breakpoints.',
    keyTakeaways: [
      'Use Flexbox for 1D alignment (headers, button groups) and CSS Grid for responsive card matrices.',
      'Apply consistent spacing, surface contrast, and typography hierarchy across every page.',
      'Always verify mobile layouts at `375px` and tablet layouts at `768px`.',
    ],
    practiceTask:
      'Build a 3-column desktop card grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`) that collapses cleanly to 1 column on mobile.',
  },
  'EDS-FE-101::Strict TypeScript Interfaces, Unions & Component Composition': {
    videoUrl: 'https://www.youtube.com/watch?v=d56mG7DezGs',
    plainEnglishSummary:
      'TypeScript lets you catch typos (`user.emial`) and missing fields while typing rather than waiting for an angry bug report in production. Discriminated unions model exact states cleanly so impossible states (like `isLoading && dataReady`) cannot occur.',
    keyTakeaways: [
      'Enable `strict: true` in `tsconfig.json` and replace `any` with clear domain interfaces or `unknown`.',
      'Use union types (`"Idle" | "Loading" | "Error" | "Ready"`) for predictable UI state transitions.',
      'Prefer composing small child components over deeply nested props.',
    ],
    practiceTask:
      'Refactor an untyped API response object into an explicit `interface LessonSummary` with optional properties properly guarded.',
  },
  'EDS-FE-101::React Hooks, Custom Hooks & Eliminating Redundant Effects': {
    videoUrl: 'https://www.youtube.com/watch?v=Ke90Tje7VS0',
    plainEnglishSummary:
      'Beginners often overuse `useEffect` to copy state that could simply be calculated directly during render! Deriving filtered lists or progress percentages inline avoids laggy double-renders and subtle stale-state bugs.',
    keyTakeaways: [
      'Compute derived values directly during render (with `useMemo` only if expensive)—do not sync state in `useEffect`.',
      'Reserve `useEffect` for true external synchronizations (timers, DOM listeners, subscriptions) with cleanup functions.',
      'Extract repeatable UI logic into clean custom hooks like `useDebounce`.',
    ],
    practiceTask:
      'Write a `useCountdown(seconds)` custom hook with a proper `clearInterval` cleanup inside `useEffect`.',
  },
  'EDS-FE-101::TanStack Query Caching, Mutations & Cache Invalidation': {
    videoUrl: 'https://www.youtube.com/watch?v=r8Dg0KVnfMA',
    plainEnglishSummary:
      'Instead of manually writing `isLoading`, `error`, and `data` states for every API screen, TanStack Query manages background caching, deduplication, and automatic refreshes cleanly with structured `queryKey` arrays.',
    keyTakeaways: [
      'Include filter values inside `queryKey` (e.g., `[\'courses\', category]`) so cached data stays accurate.',
      'Call `queryClient.invalidateQueries` inside `onSuccess` after creating/updating records.',
      'Always surface clear retry actions on network errors.',
    ],
    practiceTask:
      'Convert a manual `fetch` inside `useEffect` into a clean `useQuery` hook with loading and error states.',
  },
  'EDS-FE-101::React Hook Form + Zod Schemas & Protected SPA Routing': {
    videoUrl: 'https://www.youtube.com/watch?v=w7ejDZ8SWv8',
    plainEnglishSummary:
      'Form bugs frustrate users fast—especially when errors are silent. Pairing React Hook Form with a single Zod schema keeps inputs fast without excessive re-renders, while Protected Routes redirect unauthenticated visitors cleanly to Login.',
    keyTakeaways: [
      'Share validation constraints cleanly between UI error messages and API contracts.',
      'Protect routes both visually via `ProtectedRoute` AND authoritatively on backend API middleware.',
      'Preserve deep-link redirects across login flows when possible.',
    ],
    practiceTask:
      'Build a validated password-change form confirming `newPassword === confirmPassword` via Zod `.refine()`.',
  },
  'EDS-FE-101::Code Splitting, Re-render Control & Resilient Error Handling': {
    videoUrl: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM',
    plainEnglishSummary:
      'Shipping a massive single JS bundle makes phones wait seconds on blank screens. Splitting heavy pages with `React.lazy` loads only what the current user opens, and Error Boundaries prevent a chart crash from breaking the entire app.',
    keyTakeaways: [
      'Keep state as close as possible to the component that uses it to avoid parent-wide re-renders.',
      'Wrap routes or heavy widgets in Error Boundaries with calm recovery actions.',
      'Avoid creating new inline function/object references inside tight large lists.',
    ],
    practiceTask:
      'Run `npm run build` in `frontend/` and inspect chunk sizes printed by Vite.',
  },
  'EDS-FE-101::Automated UI Testing with Testing Library & Playwright': {
    videoUrl: 'https://www.youtube.com/watch?v=Xz6lhEzgI5I',
    plainEnglishSummary:
      'Test what users actually see and click (`getByRole("button", { name: "Sign In" })`) instead of fragile CSS class names or arbitrary `sleep(2000)` waits. Playwright drives a real browser end-to-end so you know logins, forms, and mobile drawers actually work.',
    keyTakeaways: [
      'Query elements by accessibility role and label—it improves accessibility AND avoids brittle selectors.',
      'Mock external API endpoints deterministically in unit UI tests with Vitest.',
      'Verify mobile drawer toggles explicitly on narrow viewports.',
    ],
    practiceTask:
      'Inspect `frontend/tests/portal.ui.test.tsx` to see how role locators verify Login and mobile navigation.',
  },

  // ===== EDS-BE-101: Backend Engineering =====
  'EDS-BE-101::RESTful Resource Design, Status Codes & Layered Code Structure': {
    videoUrl: 'https://www.youtube.com/watch?v=-MTSQjw5DrM',
    plainEnglishSummary:
      'Good APIs feel predictable: plural nouns for collections (`/api/courses`, `/api/interns`), clear HTTP verbs (`GET` read, `POST` create, `PATCH` update, `DELETE` remove), and honest status codes so frontend developers never have to guess why a call failed.',
    keyTakeaways: [
      'Use nouns for resource URLs and HTTP methods for actions.',
      'Keep Express route files thin—delegate validation to middleware and logic to controllers/services.',
      'Return consistent `{ success, data, message, code }` JSON envelopes.',
    ],
    practiceTask:
      'Design REST endpoints (method, path, expected status codes) for creating, listing, updating, and deleting study notes.',
  },
  'EDS-BE-101::Zod Schema Validation & Centralized Async Error Handling': {
    videoUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
    plainEnglishSummary:
      'Never trust `req.body` directly—users or buggy clients might send strings instead of numbers or extra `role: "SUPER_ADMIN"` fields! Wrapping async routes cleanly ensures rejected database promises hit one safe error handler instead of crashing Node.',
    keyTakeaways: [
      'Whitelist and validate request fields explicitly using Zod schemas.',
      'Never leak stack traces or internal DB details in production 500 JSON responses.',
      'Use custom `AppError(statusCode, message, code)` classes for predictable client feedback.',
    ],
    practiceTask:
      'Write a Zod validator verifying MongoDB-style fields cleanly before calling a controller.',
  },
  'EDS-BE-101::JWT Sessions, bcrypt Hashing & IDOR Ownership Guards': {
    videoUrl: 'https://www.youtube.com/watch?v=7Q17ubqLfaM',
    plainEnglishSummary:
      'IDOR ("Insecure Direct Object Reference") happens when a student swaps `/api/documents/101` to `/102` and downloads someone else’s file! Every protected controller must verify BOTH a valid JWT AND that the logged-in user owns or is authorized for that exact record.',
    keyTakeaways: [
      'Never query private records by `:id` alone for students—always scope queries by `internId: req.internProfile._id`.',
      'Hash passwords via `bcryptjs` and reject deactivated accounts (`isActive === false`) on every token check.',
      'Use separate signing secrets and short expiration windows for access vs refresh tokens.',
    ],
    practiceTask:
      'Trace what happens in `completeLesson` if a Student ID belonging to a non-enrolled intern calls `POST /api/courses/:id/lessons/:lessonId/complete`.',
  },
  'EDS-BE-101::Rate Limiting, Helmet CSP, CORS & Audit Logging': {
    videoUrl: 'https://www.youtube.com/watch?v=-0exw-9YJBo',
    plainEnglishSummary:
      'Rate limiting stops bots from brute-forcing login passwords 1,000 times a minute, CORS blocks untrusted external websites from calling your API using stolen cookies, and Audit Logs create a tamper-evident timeline of critical Admin actions.',
    keyTakeaways: [
      'Apply tighter rate limits on `/api/auth/*` endpoints than general read routes.',
      'Restrict CORS `origin` strictly to trusted production and configured local URLs.',
      'Record who changed what (`ADMIN_CREATED_INTERN`, `CERTIFICATE_REVOKED`) in an `auditLogs` collection.',
    ],
    practiceTask:
      'List 5 security events in an internship portal that must generate an audit log entry.',
  },
  'EDS-BE-101::Indexing, Pagination & Avoiding N+1 Query Traps': {
    videoUrl: 'https://www.youtube.com/watch?v=c2M-rlkkT5o',
    plainEnglishSummary:
      'Running a database query inside a `for` loop over 500 students executes 501 round-trips to MongoDB (the classic N+1 trap!). Fetching related items in one `$in` query or aggregation pipeline reduces 501 round-trips down to 1 or 2 fast queries.',
    keyTakeaways: [
      'Always paginate list endpoints (`page`, `limit`) with hard max caps.',
      'Batch-fetch related documents using `$in: ids` and index-map in memory with `Map`.',
      'Create compound indexes matching your exact filter + sort fields.',
    ],
    practiceTask:
      'Convert a loop calling `Progress.findOne({ courseId })` 10 times into one `Progress.find({ courseId: { $in: courseIds } })` lookup.',
  },
  'EDS-BE-101::File Uploads, GridFS Streaming & Email Integrations': {
    videoUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
    plainEnglishSummary:
      'Always verify file extensions AND MIME types and cap upload megabytes in Multer before storing anything. When sending transactional emails (like welcome credentials), fail gracefully or surface clear diagnostics if SMTP isn’t configured yet.',
    keyTakeaways: [
      'Enforce strict file size limits and allow-listed MIME types on upload routes.',
      'Stream GridFS downloads with `Content-Disposition` headers rather than exposing raw file paths.',
      'Never report an email as sent unless the SMTP/provider transport actually accepted it.',
    ],
    practiceTask:
      'Check how Multer MIME validation prevents uploading `.exe` or `.sh` scripts disguised as assignment PDFs.',
  },
  'EDS-BE-101::Integration Testing with Vitest, Supertest & Ephemeral DBs': {
    videoUrl: 'https://www.youtube.com/watch?v=7r4xVDI2vho',
    plainEnglishSummary:
      'Integration tests prove your Routes + Middleware + Mongoose Models + Business Logic actually work together cleanly end-to-end against a real MongoDB instance.',
    keyTakeaways: [
      'Reset test DB cleanly before suites (`dropDatabase`) and never point test runners at production URIs.',
      'Assert RBAC boundaries (Admin allowed, Mentor scoped, Student forbidden) explicitly.',
      'Run the full suite after every controller/route edit.',
    ],
    practiceTask:
      'Read `backend/tests/portal.e2e.test.ts` test #21 to see multi-role career workspace isolation in action.',
  },
  'EDS-BE-101::Health Checks, Graceful Shutdown & Serverless Connection Reuse': {
    videoUrl: 'https://www.youtube.com/watch?v=-0exw-9YJBo',
    plainEnglishSummary:
      'In serverless environments like Vercel Functions, your Express app wakes up fast and handles requests concurrently. Reusing one cached Mongoose connection across warm requests prevents connection-limit errors under load.',
    keyTakeaways: [
      'Check `mongoose.connection.readyState` before reconnecting on incoming requests.',
      'Expose `/api/health` verifying both HTTP uptime and live database connectivity.',
      'Configure clean `SIGINT`/`SIGTERM` handlers on long-running servers to drain connections smoothly.',
    ],
    practiceTask:
      'Call `GET /api/health` locally or live and inspect its JSON readiness fields.',
  },

  // ===== EDS-PY-101: Python Programming =====
  'EDS-PY-101::Virtual Environments, Data Structures & Context Managers': {
    videoUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
    plainEnglishSummary:
      'Think of a Python virtual environment (`venv`) as a separate toolbox per project so upgrading a library for Project B never breaks Project A. Mastering lists, dicts, sets, and `with open(...)` context managers ensures files close safely and lookups run instantaneously.',
    keyTakeaways: [
      'Always create isolated `venv` environments and pin dependencies in `requirements.txt`.',
      'Use `dict` and `set` for O(1) membership lookups instead of scanning large lists repeatedly.',
      'Always open files/connections via `with ...:` context managers so resources release cleanly even on errors.',
    ],
    codeExample: {
      title: 'Safe File Reading + O(1) Deduplication',
      language: 'python',
      code: `from pathlib import Path

seen_emails: set[str] = set()
with Path("students.txt").open("r", encoding="utf-8") as f:
    for raw_line in f:
        email = raw_line.strip().lower()
        if email and email not in seen_emails:
            seen_emails.add(email)`,
      explanation:
        'Using `with` closes the file automatically, and `seen_emails` (a `set`) checks duplicates in constant O(1) time.',
    },
    practiceTask:
      'Create a `.venv`, activate it, and write a 10-line Python script counting word frequencies in a sample string using `collections.Counter`.',
  },
  'EDS-PY-101::Type Hints, Comprehensions, Generators & Logging': {
    videoUrl: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
    plainEnglishSummary:
      'Type hints act like helpful labels (`def add(a: int, b: int) -> int`), generators stream massive files one line at a time without crashing your RAM, and `logging` gives timestamped audit levels instead of messy `print()` statements.',
    keyTakeaways: [
      'Annotate function parameters and return types cleanly for editor autocomplete and static checks.',
      'Use generator expressions `(x for x in ...)` instead of `[...]` when streaming giant datasets.',
      'Prefer structured `logging` (`INFO`, `WARNING`, `ERROR`) over `print()` in services.',
    ],
    practiceTask:
      'Rewrite a `for` loop building a squared list `[x * x ...]` as a comprehension, then swap to a generator expression inside `sum(...)`.',
  },
  'EDS-PY-101::Clean Exception Handling, Pathlib & Package Structure': {
    videoUrl: 'https://www.youtube.com/watch?v=JeznW_7DlB0',
    plainEnglishSummary:
      'Writing `except Exception: pass` hides critical bugs silently! Catch specific errors (like `FileNotFoundError` or `ValueError`), log helpful context, and use `pathlib.Path` so paths work seamlessly on Windows, macOS, and Linux.',
    keyTakeaways: [
      'Never use bare `except:` blocks—catch specific exception classes and raise informative errors.',
      'Use `pathlib.Path` instead of string concatenation (`"/" + file`).',
      'Split logic cleanly into importable modules under `src/` with an `if __name__ == "__main__":` CLI entrypoint.',
    ],
    practiceTask:
      'Build a safe `load_json_config(path: Path)` function raising a clear `FileNotFoundError` message if the config is missing.',
  },
  'EDS-PY-101::Consuming External REST APIs & Writing CLI Utilities': {
    videoUrl: 'https://www.youtube.com/watch?v=0sOvCWFmrtA',
    plainEnglishSummary:
      'External APIs can hang forever or throttle your script! Always pass an explicit `timeout=10`, check HTTP error statuses (`raise_for_status()`), and build clean command-line flags with `argparse` so teammates can run your tools effortlessly.',
    keyTakeaways: [
      'Always set explicit request timeouts (`requests.get(url, timeout=10)`) so scripts never hang indefinitely.',
      'Inspect `response.raise_for_status()` and handle transient 429/5xx retries gracefully.',
      'Provide clean `--help` flags via `argparse` or `typer`.',
    ],
    practiceTask:
      'Write a short CLI script accepting `--city` and hitting a public JSON endpoint with a 5-second timeout.',
  },
  'EDS-PY-101::FastAPI Routing, Pydantic Validation & Dependency Injection': {
    videoUrl: 'https://www.youtube.com/watch?v=tLKKmouUams',
    plainEnglishSummary:
      'FastAPI turns Python type hints into lightning-fast API validation and automatic Swagger `/docs` pages! Pydantic automatically converts and checks incoming JSON payloads before your endpoint function runs.',
    keyTakeaways: [
      'Define strict Request/Response Pydantic models separate from internal database records.',
      'Leverage `Depends(...)` for clean DB sessions and current-user auth checks.',
      'Inspect auto-generated OpenAPI interactive docs at `/docs` during development.',
    ],
    practiceTask:
      'Create a small FastAPI app with a `POST /interns` endpoint validated by a Pydantic `BaseModel` and test it in `/docs`.',
  },
  'EDS-PY-101::Database Persistence & Parameterized Queries in Python': {
    videoUrl: 'https://www.youtube.com/watch?v=0sOvCWFmrtA',
    plainEnglishSummary:
      'Never build SQL strings with `f"SELECT * FROM users WHERE email = \'{email}\'"`—an attacker can inject malicious SQL (`\' OR 1=1 --`)! Parameterized queries separate SQL structure from user inputs cleanly so injection becomes impossible.',
    keyTakeaways: [
      'Always pass parameters (`%s` / `:param` / ORM filters)—zero f-string SQL interpolation.',
      'Wrap multi-step balance/status updates inside explicit database transactions.',
      'Pool database connections cleanly instead of reconnecting per request.',
    ],
    practiceTask:
      'Spot the SQL injection flaw in an f-string query and rewrite it using safe bind parameters.',
  },
  'EDS-PY-101::Pytest Fixtures, Parametrize & Mocking External Services': {
    videoUrl: 'https://www.youtube.com/watch?v=cHYq1MRoyI0',
    plainEnglishSummary:
      'Pytest fixtures prepare clean temporary test data (`tmp_path`, fake DB rows) automatically, while `@pytest.mark.parametrize` lets one test function verify 10 edge cases without copy-pasting code.',
    keyTakeaways: [
      'Use `@pytest.mark.parametrize` to test empty strings, boundaries, and valid cases cleanly.',
      'Mock external network APIs (`monkeypatch` / `unittest.mock`) so tests stay fast and offline.',
      'Organize shared setup cleanly inside `conftest.py`.',
    ],
    practiceTask:
      'Write a `@pytest.mark.parametrize` test checking a `calculate_grade(score)` helper at boundaries `0, 49, 50, 79, 80, 100`.',
  },
  'EDS-PY-101::Packaging, Linting with Ruff & Production Checklists': {
    videoUrl: 'https://www.youtube.com/watch?v=cHYq1MRoyI0',
    plainEnglishSummary:
      'Clean formatting and automated linting (`ruff`) catch unused imports, dead variables, and subtle bugs in under a second before code reaches review.',
    keyTakeaways: [
      'Centralize project metadata and tool rules cleanly in `pyproject.toml`.',
      'Run `ruff check` and `pytest` automatically on pull requests.',
      'Separate development test dependencies from minimal production runtime dependencies.',
    ],
    practiceTask:
      'Draft a minimal `pyproject.toml` configuring Python >=3.11 and Ruff lint checks.',
  },

  // ===== EDS-JV-101: Java Programming =====
  'EDS-JV-101::SOLID OOP Design, Immutability & Java Records': {
    videoUrl: 'https://www.youtube.com/watch?v=eIrMbAQSU34',
    plainEnglishSummary:
      'Java Records turn 50 lines of getters, equals, hashCode, and toString boilerplate into ONE readable line (`public record InternDto(String name, String domain) {}`)—and immutable objects prevent mysterious accidental data mutations.',
    keyTakeaways: [
      'Keep classes single-purpose (Single Responsibility) and depend on interfaces instead of concrete classes.',
      'Use Java `record` types for immutable DTOs and API responses.',
      'Keep mutable entities protected behind clear business methods instead of exposing raw setters everywhere.',
    ],
    practiceTask:
      'Rewrite a 3-field mutable POJO class (`UserResponse`) as a clean immutable Java `record`.',
  },
  'EDS-JV-101::Collections, Generics, Optional & Stream API': {
    videoUrl: 'https://www.youtube.com/watch?v=grEKMHGYyns',
    plainEnglishSummary:
      'Instead of hitting infamous `NullPointerException` crashes, `Optional<T>` makes missing values explicit in the method signature, while the Stream API reads like plain English pipelines (`list.stream().filter(...).map(...).toList()`).',
    keyTakeaways: [
      'Use `List`, `Set`, `Map` interfaces on declarations so implementations stay swappable.',
      'Return `Optional<T>` from repository lookups when an item might not exist—avoid `Optional` as fields.',
      'Use Streams for clean readable filter/map pipelines without nested loops.',
    ],
    practiceTask:
      'Filter a list of interns with score >= 80, sort descending, and map to uppercase names using Java Streams.',
  },
  'EDS-JV-101::Spring IoC Container, Constructor Injection & RestControllers': {
    videoUrl: 'https://www.youtube.com/watch?v=vtPkZShrvXQ',
    plainEnglishSummary:
      'Spring Boot builds and wires your Services and Repositories automatically using Dependency Injection. Prefer Constructor Injection (`private final CourseService service;`) over `@Autowired` on fields so dependencies are required and trivially testable.',
    keyTakeaways: [
      'Use Constructor Injection with `final` fields—zero hidden mutable `@Autowired` field injection.',
      'Annotate HTTP handlers cleanly with `@RestController` and `@RequestMapping`.',
      'Validate incoming JSON DTOs declaratively with `@Valid` and Jakarta Bean Validation.',
    ],
    practiceTask:
      'Create a clean `@RestController` with Constructor Injection accepting `@Valid` DTO input.',
  },
  'EDS-JV-101::Global Exception Handling with @RestControllerAdvice': {
    videoUrl: 'https://www.youtube.com/watch?v=9SGDpanrc8U',
    plainEnglishSummary:
      'Instead of wrapping every single controller method in repetitive `try/catch` blocks, `@RestControllerAdvice` catches errors across your entire Spring app in one place and returns clean HTTP 400/404 JSON error responses.',
    keyTakeaways: [
      'Return consistent RFC 7807 `ProblemDetail` or clean JSON error shapes across all endpoints.',
      'Map domain exceptions (`ResourceNotFoundException` -> 404) centrally.',
      'Never expose internal SQL or stack traces to API callers.',
    ],
    practiceTask:
      'Write a `@RestControllerAdvice` handler mapping `MethodArgumentNotValidException` to HTTP 400 with field error messages.',
  },
  'EDS-JV-101::Entity vs DTO Separation & Avoiding JPA N+1 Traps': {
    videoUrl: 'https://www.youtube.com/watch?v=9SGDpanrc8U',
    plainEnglishSummary:
      'Returning raw JPA `@Entity` objects from controllers risks leaking password hashes or triggering hundreds of hidden lazy-loading SQL queries! Always map to clean DTOs and use `@EntityGraph` or `JOIN FETCH` when loading child relations.',
    keyTakeaways: [
      'Never expose database `@Entity` classes directly as API inputs or outputs—map to DTOs.',
      'Inspect generated Hibernate SQL locally (`spring.jpa.show-sql`) to spot accidental N+1 queries.',
      'Prefer explicit `JOIN FETCH` or `@EntityGraph` for required child collections.',
    ],
    practiceTask:
      'Explain why putting `@OneToMany` lists straight into Jackson JSON serialization can trigger N+1 SQL queries.',
  },
  'EDS-JV-101::@Transactional Boundaries & Schema Migrations (Flyway)': {
    videoUrl: 'https://www.youtube.com/watch?v=9SGDpanrc8U',
    plainEnglishSummary:
      'Think of `@Transactional` as "all succeed together, or all roll back cleanly"—if debiting Account A succeeds and crediting Account B fails, nothing is half-broken. Flyway versions SQL table changes like Git commits so Production stays synchronized with code.',
    keyTakeaways: [
      'Disable `ddl-auto=update` in production; manage tables cleanly with versioned Flyway migrations (`V1__...sql`).',
      'Place `@Transactional` on Service methods (and `@Transactional(readOnly = true)` for queries).',
      'Keep network calls outside open database transactions so connections aren’t held open needlessly.',
    ],
    practiceTask:
      'Write two sequential Flyway SQL files (`V1__create_interns.sql` and `V2__add_intern_status_index.sql`).',
  },
  'EDS-JV-101::Securing REST APIs with Stateless Authentication & BCrypt': {
    videoUrl: 'https://www.youtube.com/watch?v=7Q17ubqLfaM',
    plainEnglishSummary:
      'REST APIs don’t need server-memory sessions—set `SessionCreationPolicy.STATELESS`, hash user passwords with `BCryptPasswordEncoder`, and verify role authorities cleanly with `SecurityFilterChain` + `@PreAuthorize`.',
    keyTakeaways: [
      'Configure stateless JWT filter chains and whitelist only login/health public endpoints.',
      'Hash passwords with `BCryptPasswordEncoder`; never log raw credentials.',
      'Guard admin endpoints with `@PreAuthorize("hasRole(\'ADMIN\')")`.',
    ],
    practiceTask:
      'Trace how `OncePerRequestFilter` extracts a `Bearer` token and populates `SecurityContextHolder`.',
  },
  'EDS-JV-101::Unit & Slice Testing with JUnit 5, Mockito & MockMvc': {
    videoUrl: 'https://www.youtube.com/watch?v=9SGDpanrc8U',
    plainEnglishSummary:
      'Fast unit tests mock repository dependencies with Mockito to test Service math/rules in milliseconds, while `@WebMvcTest` + `MockMvc` tests HTTP routing, validation, and JSON serialization without booting the whole database.',
    keyTakeaways: [
      'Test pure business rules cleanly with JUnit 5 + Mockito without slow Spring context startup.',
      'Use `@WebMvcTest` to verify HTTP status codes and `@Valid` rejection rules.',
      'Use `@DataJpaTest` (or Testcontainers) for real SQL query verification.',
    ],
    practiceTask:
      'Write a JUnit 5 test verifying a service throws `ResourceNotFoundException` when `repository.findById` returns `Optional.empty()`.',
  },
};
