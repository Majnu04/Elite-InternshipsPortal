import type { CourseSeed } from './officialDomainCourses';

export const SOFTWARE_TRACK_COURSES: CourseSeed[] = [
  {
    code: 'EDS-FE-101',
    title: 'Frontend Engineering & Modern React UI Systems',
    category: 'Frontend Development',
    level: 'Intermediate',
    estimatedHours: 44,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Frontend Development', 'Frontend', 'React', 'UI Developer'],
    description:
      'Build accessible, high-performance web interfaces using HTML5 semantics, Tailwind CSS, TypeScript, React, React Router, TanStack Query, state management, and automated UI testing.',
    objectives: [
      'Craft semantic, WCAG-accessible, mobile-first layouts using Tailwind CSS and Flexbox/Grid',
      'Build reusable typed React components, custom hooks, and multi-page SPA routing',
      'Integrate REST APIs cleanly with TanStack Query caching, mutations, and Zod forms',
      'Optimize bundle performance and write non-flaky component and E2E UI tests',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Accessible Component Library & Design Tokens',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Build reusable responsive Modal, Table, Badge, Form Input, and Navigation Drawer components in React + TypeScript.',
        instructions:
          '1. Support keyboard Escape close and focus visibility.\n2. Ensure zero horizontal overflow down to 360px viewport width.\n3. Document props cleanly with TypeScript.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Semantic HTML and keyboard accessibility',
          'Clean TypeScript prop interfaces',
          'Responsive mobile/tablet/desktop layout',
        ],
      },
      {
        title: 'Task 2: API-Driven Multi-Filter Dashboard & Validated Forms',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Connect a searchable, paginated data view to live API endpoints using TanStack Query + React Hook Form + Zod.',
        instructions:
          '1. Handle loading, empty, and error UI states.\n2. Implement URL/query-driven pagination and search.\n3. Validate form inputs cleanly before submission.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Reliable cache invalidation on mutations',
          'Clear error feedback without crashes',
          'Strict Zod schema validation',
        ],
      },
      {
        title: 'Task 3: Production Frontend Capstone & Lighthouse Optimization',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver a polished, route-protected React web application deployed live with code-splitting and clean error boundaries.',
        instructions:
          '1. Implement React Router lazy routes and protected role views.\n2. Run production build (tsc -b && vite build) with zero warnings.\n3. Submit GitHub repository and live deployed URL.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Complete end-to-end UX polish',
          'Fast responsive interaction across devices',
          'Live deployed URL verified',
        ],
      },
    ],
    modules: [
      {
        title: 'Semantic HTML5, Accessibility & Responsive Tailwind UI',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Master accessible markup, CSS Grid/Flexbox layouts, mobile-first breakpoints, and clean visual hierarchy.',
        outcomes: [
          'Build WCAG-compliant forms, buttons, and navigation menus',
          'Ship zero-overflow responsive layouts across mobile, tablet, and desktop',
        ],
        lessons: [
          {
            title: 'Semantic HTML5, ARIA Roles & Keyboard Navigation',
            summary:
              'Structure interfaces that work seamlessly for keyboard users, screen readers, and touch devices.',
            durationMinutes: 35,
            content: `1. Native Elements Beat Custom Divs
Use native <button type="button">, <nav>, <main>, <header>, <label htmlFor="id">, and <a href="..."> elements instead of clickable <div> elements. Native elements give you Tab focus, Enter/Space activation, and screen-reader announcements for free.

2. Accessible Forms & Error Messaging
Every input needs an associated <label>. Connect inline error text using aria-describedby and mark invalid fields with aria-invalid="true" so assistive tools announce exact validation issues.

3. Keyboard Focus Checklist
Never write outline: none without providing a visible focus-visible ring (e.g., focus-visible:ring-2 focus-visible:ring-blue-500). Ensure modals close on Escape.`,
            resources: [
              { label: 'MDN Web Docs: Accessibility Basics', url: 'https://developer.mozilla.org/en-US/docs/Learn/Accessibility', type: 'Link' },
              { label: 'WAI-ARIA Authoring Practices Guide', url: 'https://www.w3.org/WAI/ARIA/apg/', type: 'Document' },
            ],
            quiz: {
              title: 'Accessibility & Semantics Check',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should interactive actions use native <button> elements instead of clickable <div> tags?',
                  options: [
                    '<button> provides built-in keyboard focus, Enter/Space activation, and screen-reader role semantics',
                    '<div> tags cannot accept Tailwind CSS classes',
                    '<button> disables CSS transitions',
                    'Screen readers ignore <button> text',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Native buttons automatically support Tab navigation and assistive technologies without custom ARIA hacks.',
                },
                {
                  question: 'What is the purpose of connecting an <input> to a <label htmlFor="...">?',
                  options: [
                    'Increases font size automatically',
                    'Enables screen readers to announce the field label and lets mouse users focus the input by clicking the label',
                    'Bypasses HTML5 required validation',
                    'Encrypts form values before sending',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Explicit label association improves both usability (larger click target) and screen-reader accessibility.',
                },
              ],
            },
          },
          {
            title: 'Responsive CSS Grid, Flexbox & Tailwind Design Systems',
            summary:
              'Design mobile-first card grids, sidebars, and tables that scale smoothly from 360px phones to wide monitors.',
            durationMinutes: 35,
            content: `1. Mobile-First Breakpoint Thinking
Write single-column vertical stacking first (grid-cols-1 gap-4), then add progressive columns at md: (768px) and lg: (1024px). This prevents cramped 3-column layouts on phones.

2. Handling Wide Data Tables on Mobile
Never force horizontal page scrolling. Wrap wide tables inside overflow-x-auto containers OR switch to stacked mobile summary cards below sm:/md: breakpoints.

3. Consistent Spacing & Color Tokens
Stick to a predictable spacing scale (4px/8px multiples) and semantic tokens (surface, border, primary accent, success/warning/danger badges).`,
            resources: [
              { label: 'Tailwind CSS Responsive Design Guide', url: 'https://tailwindcss.com/docs/responsive-design', type: 'Link' },
              { label: 'CSS Tricks: Complete Guide to Grid', url: 'https://css-tricks.com/snippets/css/complete-guide-grid/', type: 'Document' },
            ],
            quiz: {
              title: 'Responsive Layout Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What does Tailwind class "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" produce?',
                  options: [
                    '3 columns on mobile and 1 on desktop',
                    '1 column on mobile, 2 columns at >=768px, and 3 columns at >=1024px',
                    'Hides cards below 768px',
                    'Locks column widths to 100px',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Tailwind applies unprefixed utilities first and layers breakpoint overrides as viewport width increases.',
                },
                {
                  question: 'What happens if a long URL or code string inside a narrow flex card lacks min-w-0 / truncate / break-all?',
                  options: [
                    'It can force the flex container wider than the phone viewport and trigger horizontal overflow',
                    'It automatically turns into an icon',
                    'React strips the string',
                    'Nothing; flex items always clip text automatically',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Flex children default to min-width: auto, so adding min-w-0 allows truncate or wrapping to prevent overflow.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'TypeScript & Modern React Component Architecture',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Build clean reusable UI primitives, strongly typed props, custom hooks, and predictable local state.',
        outcomes: [
          'Eliminate prop-type mismatches at compile time',
          'Extract clean reusable custom hooks and avoid redundant effects',
        ],
        lessons: [
          {
            title: 'Strict TypeScript Interfaces, Unions & Component Composition',
            summary:
              'Catch broken API shapes and missing props during build time instead of in a user browser.',
            durationMinutes: 35,
            content: `1. Modeling UI States with Discriminated Unions
Instead of loose booleans (isLoading, isError, data), model clear explicit states and type every API payload strictly. Avoid "any" so refactoring a backend field immediately highlights every affected component.

2. Children & Composition Patterns
Pass structured JSX via children or render slots instead of building mega-components with 25 boolean flags. Keep presentational primitives (Modal, Badge, StatCard) decoupled from specific business API calls.`,
            resources: [
              { label: 'React + TypeScript Cheatsheet', url: 'https://react-typescript-cheatsheet.netlify.app/', type: 'Link' },
            ],
            quiz: {
              title: 'TypeScript in React Check',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should TypeScript "any" types be avoided for API response objects in React?',
                  options: [
                    'Using "any" disables type checking, letting renamed or missing fields silently produce runtime "undefined" crashes',
                    'Vite rejects files without "any"',
                    '"any" slows down browser CSS rendering',
                    'TypeScript removes JSX support without "any"',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Strict interfaces surface contract mismatches immediately during tsc typecheck.',
                },
              ],
            },
          },
          {
            title: 'React Hooks, Custom Hooks & Eliminating Redundant Effects',
            summary:
              'Avoid infinite useEffect loops and extract clean reusable logic with custom hooks.',
            durationMinutes: 35,
            content: `1. Derived State Belongs in Render
If you can compute filteredItems or completionCount directly from props or state during render, do NOT copy it into another useState + useEffect pair. Derived computation is simpler and never out of sync.

2. Extracting Custom Hooks
Move reusable behaviors (useDebounce, usePagination, useAuth) into hooks/ files so page components remain concise and focused on rendering UI cleanly.`,
            resources: [
              { label: 'React Docs: You Might Not Need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect', type: 'Link' },
            ],
            quiz: {
              title: 'React Hooks Mastery Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'How should derived data (such as a filtered search array from existing query data) be handled in React?',
                  options: [
                    'Computed directly during render (with useMemo only if genuinely expensive) rather than duplicated in extra useState + useEffect',
                    'Written to window.localStorage inside useEffect',
                    'Polled with setInterval',
                    'Stored inside Redux globals exclusively',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Computing derived data during render eliminates stale sync bugs and redundant re-renders.',
                },
                {
                  question: 'When calling useEffect with external dependencies, why must the dependency array be complete?',
                  options: [
                    'Missing dependencies capture stale closures from earlier renders and cause subtle state bugs',
                    'Complete arrays bypass JSX compilation',
                    'Empty arrays run on every keystroke',
                    'React ignores dependency arrays in production',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Honest dependency lists ensure effects re-run whenever values they read actually change.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Server State, Routing & Form Engineering',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Connect frontend apps cleanly to REST APIs with TanStack Query, React Router, and React Hook Form + Zod.',
        outcomes: [
          'Manage query caching, mutations, and error recovery cleanly',
          'Validate complex forms cleanly on submit and field change',
        ],
        lessons: [
          {
            title: 'TanStack Query Caching, Mutations & Cache Invalidation',
            summary:
              'Keep dashboards, counts, and tables automatically synchronized with backend data.',
            durationMinutes: 40,
            content: `1. Deterministic Query Keys
Structure query keys around the exact parameters read in queryFn: ['admin-interns', page, search, status]. Whenever any parameter changes, TanStack Query fetches automatically and caches prior pages.

2. Mutations & Invalidation
On useMutation onSuccess, call queryClient.invalidateQueries for all affected lists and summary dashboards so newly created or updated items appear immediately without requiring manual browser refresh.`,
            resources: [
              { label: 'TanStack Query Documentation', url: 'https://tanstack.com/query/latest', type: 'Link' },
            ],
            quiz: {
              title: 'TanStack Query Check',
              passingScore: 70,
              questions: [
                {
                  question: 'What happens if you include filter parameters in queryKey, such as ["courses", category, period]?',
                  options: [
                    'Each filter state gets an isolated cache slot and triggers fresh requests automatically when changed',
                    'It encrypts HTTP cookies',
                    'It deletes old database documents',
                    'It prevents mutations from running',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Query keys identify cache entries uniquely by query parameters.',
                },
              ],
            },
          },
          {
            title: 'React Hook Form + Zod Schemas & Protected SPA Routing',
            summary:
              'Deliver instant form validation feedback alongside clean nested routing and SPA fallbacks.',
            durationMinutes: 35,
            content: `1. Schema-Driven Forms with Zod
Define one Zod schema describing email formatting, password strength, dates, and optional fields. Connect it via zodResolver to React Hook Form for zero boilerplate validation.

2. React Router Deep Links & Fallbacks
Configure BrowserRouter nested routes cleanly, wrap protected dashboards with role-checking guards, and verify production hosting serves index.html for all non-API paths so refreshing /student/courses/:id works seamlessly.`,
            resources: [
              { label: 'React Router Official Guide', url: 'https://reactrouter.com/', type: 'Link' },
              { label: 'Zod Documentation', url: 'https://zod.dev/', type: 'Document' },
            ],
            quiz: {
              title: 'Forms & Routing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why does a React SPA deployed in production need a catch-all rewrite to index.html for non-API paths?',
                  options: [
                    'So direct navigation or browser refresh on nested URLs like /admin/courses/123 loads the React app instead of returning a server 404',
                    'So CSS files compile twice',
                    'To expose server environment variables',
                    'To disable browser history',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Client-side routers handle deep paths only after index.html boots in the browser.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Frontend Performance, Error Boundaries & Testing',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Profile render bottlenecks, implement route code-splitting, and verify interactive flows with automated UI tests.',
        outcomes: [
          'Reduce initial JS payload size via lazy routes',
          'Verify accessible workflows using React Testing Library and Playwright',
        ],
        lessons: [
          {
            title: 'Code Splitting, Re-render Control & Resilient Error Handling',
            summary:
              'Keep initial page load fast and prevent isolated widget errors from crashing the entire app.',
            durationMinutes: 30,
            content: `1. Route-Based Code Splitting
Use React.lazy() + <Suspense> for heavy admin charts or rarely visited pages so initial login and dashboard bundles stay lightweight.

2. Graceful Loading, Empty & Error States
Never show a blank white screen while fetching or when a list is empty. Provide explicit spinners, informative empty-state guidance, and retry buttons on network failure.`,
            resources: [
              { label: 'web.dev: Optimize Core Web Vitals', url: 'https://web.dev/explore/learn-core-web-vitals', type: 'Link' },
            ],
            quiz: {
              title: 'Performance Optimization Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the biggest performance benefit of route-based React.lazy() code splitting?',
                  options: [
                    'Users download JavaScript chunks only for the route they visit instead of loading every admin chart on the login screen',
                    'It removes TypeScript from the codebase',
                    'It compresses MongoDB collections',
                    'It disables browser caching',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Splitting routes trims initial bundle parse/download time on mobile and slower connections.',
                },
              ],
            },
          },
          {
            title: 'Automated UI Testing with Testing Library & Playwright',
            summary:
              'Test real user interactions instead of fragile internal component state.',
            durationMinutes: 35,
            content: `1. Behavior-Driven Component Tests
Query elements the way real users find them: getByRole('button', { name: /submit/i }), getByLabelText('Email Address'). Avoid asserting internal CSS class names.

2. End-to-End Viewport Checks
Run Playwright browser journeys verifying login redirects, modal creation, error banners, and mobile drawer navigation across 390px and 1280px viewports.`,
            resources: [
              { label: 'Testing Library Guiding Principles', url: 'https://testing-library.com/docs/guiding-principles/', type: 'Link' },
            ],
            quiz: {
              title: 'Frontend Testing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which locator strategy aligns best with accessibility and resists brittle markup refactoring?',
                  options: [
                    'User-facing role and label locators like getByRole and getByLabelText',
                    'Deeply nested nth-child CSS chains',
                    'Random auto-generated Tailwind hashes',
                    'Hardcoded pixel coordinates',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Role/label queries verify accessible naming while surviving structural CSS wrapper edits.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-BE-101',
    title: 'Backend Engineering, APIs & Scalable Services',
    category: 'Backend Development',
    level: 'Intermediate',
    estimatedHours: 44,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Backend Development', 'Backend', 'Node.js', 'API Development'],
    description:
      'Design and engineer resilient REST APIs with Node.js, Express, TypeScript, MongoDB/PostgreSQL, authentication, rate limiting, caching, file streaming, and automated testing.',
    objectives: [
      'Architect modular route -> validator -> controller -> service -> database layers',
      'Implement secure JWT auth, bcrypt hashing, RBAC, and defense against IDOR & injection',
      'Design transactional data mutations, indexes, pagination, and audit trails',
      'Build health checks, graceful shutdown, background-safe jobs, and Supertest E2E suites',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Layered REST API Boilerplate & Zod Validation',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Create an Express + TypeScript API server with Helmet, CORS, rate limiting, /api/health, and Zod middleware.',
        instructions:
          '1. Configure structured environment loading without committed secrets.\n2. Add centralized error classes and asyncHandler.\n3. Verify 400 validation errors return clear field messages.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Zero unvalidated req.body fields',
          'Clean middleware separation',
          'Working health check endpoint',
        ],
      },
      {
        title: 'Task 2: Auth, RBAC & Document Ownership Service',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Implement login, password reset flow, role guards, and strict owner-only resource access.',
        instructions:
          '1. Hash passwords with bcrypt (12 rounds).\n2. Enforce ADMIN vs STUDENT role access on routes.\n3. Add audit logging for sensitive state changes.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'IDOR protection verified',
          'Zero plaintext secrets or hashes exposed in JSON responses',
          'Audit logs capture actor and action',
        ],
      },
      {
        title: 'Task 3: Paginated Analytics API & Integration Test Suite',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver indexed database aggregations, pagination endpoints, and full Vitest + Supertest integration coverage.',
        instructions:
          '1. Build dynamic dashboard aggregation queries.\n2. Implement limit/page pagination metadata.\n3. Pass automated integration tests covering happy paths and 401/403 security boundaries.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Efficient indexed queries',
          'Complete E2E test suite passing',
          'Clean API documentation',
        ],
      },
    ],
    modules: [
      {
        title: 'API Architecture, Routing & Request Validation',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Structure maintainable Node.js + Express + TypeScript backends with clean separation of concerns.',
        outcomes: [
          'Design intuitive REST resource endpoints and status codes',
          'Enforce server-side input schemas with Zod middleware',
        ],
        lessons: [
          {
            title: 'RESTful Resource Design, Status Codes & Layered Code Structure',
            summary:
              'Organize routes, middleware, validators, controllers, services, and models without spaghetti handlers.',
            durationMinutes: 35,
            content: `1. Clean Backend Layering
- Routes: Map HTTP paths + auth guards + Zod validators to controllers.
- Controllers: Parse validated inputs, call services/models, format HTTP JSON responses.
- Services: Encapsulate reusable business logic (e.g., metrics calculation, PDF generation, email delivery).

2. Semantic HTTP Status Codes
Return 201 Created on new records, 400 Bad Request on validation failures, 401 Unauthorized when unauthenticated, 403 Forbidden when missing permission, 404 Not Found, and 409 Conflict on duplicate emails/codes.`,
            resources: [
              { label: 'REST API Naming & Best Practices', url: 'https://restfulapi.net/', type: 'Link' },
              { label: 'Express Routing Guide', url: 'https://expressjs.com/en/guide/routing.html', type: 'Document' },
            ],
            quiz: {
              title: 'REST Design Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why is blindly passing req.body into Model.findByIdAndUpdate(id, req.body) dangerous?',
                  options: [
                    'A malicious caller could inject protected fields like role="SUPER_ADMIN" or completionApproved=true (mass assignment)',
                    'Mongoose rejects JSON objects',
                    'It prevents TypeScript compilation',
                    'It speeds up queries too much',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Explicitly whitelisting allowed fields via Zod/controllers prevents privilege escalation and mass assignment.',
                },
                {
                  question: 'Which HTTP status code indicates valid authentication credentials that lack permission for a specific endpoint?',
                  options: ['200 OK', '401 Unauthorized', '403 Forbidden', '500 Internal Server Error'],
                  correctOptionIndex: 2,
                  explanation: '401 means unauthenticated/invalid token; 403 means authenticated user lacks required role/ownership.',
                },
              ],
            },
          },
          {
            title: 'Zod Schema Validation & Centralized Async Error Handling',
            summary:
              'Never trust client inputs and catch every async failure gracefully without crashing Node.js.',
            durationMinutes: 35,
            content: `1. Boundary Validation Middleware
Attach validateBody(zodSchema) before controllers so invalid emails, negative stipends, or malformed dates fail immediately with clean 400 field-level errors.

2. ObjectId & Cast Safety
Check mongoose.Types.ObjectId.isValid(id) before database lookups so malformed URL IDs return 400 instead of uncaught 500 CastErrors. Always wrap async controllers in asyncHandler.`,
            resources: [
              { label: 'Zod Official Documentation', url: 'https://zod.dev/', type: 'Link' },
            ],
            quiz: {
              title: 'Validation & Error Handling Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What does an Express asyncHandler wrapper prevent?',
                  options: [
                    'Unhandled promise rejections inside async route functions bypassing the global error middleware',
                    'Mongoose connecting to MongoDB',
                    'JSON serialization',
                    'HTTPS encryption',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Forwarding rejected async errors via next(err) ensures unified JSON error responses.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Authentication, Security Hardening & Audit Trails',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Protect APIs against brute force, unauthorized data exposure, and privilege escalation.',
        outcomes: [
          'Implement bcrypt + JWT sessions safely',
          'Enforce rate limiting, strict CORS, security headers, and audit logs',
        ],
        lessons: [
          {
            title: 'JWT Sessions, bcrypt Hashing & IDOR Ownership Guards',
            summary:
              'Authenticate users cleanly and verify record ownership on every endpoint.',
            durationMinutes: 40,
            content: `1. Never Store Plaintext Secrets or Passwords
Hash passwords with bcrypt (12 salt rounds). Explicitly strip passwordHash from user serialization and load JWT_SECRET from environment variables only.

2. Defeating Insecure Direct Object Reference (IDOR)
Even if a student has a valid JWT token, endpoints like GET /api/documents/:id or /api/submissions/:id MUST verify document.ownerInternId === req.internProfile._id (unless the caller is ADMIN/assigned MENTOR).`,
            resources: [
              { label: 'OWASP API Security Top 10', url: 'https://owasp.org/API-Security/', type: 'Link' },
            ],
            quiz: {
              title: 'API Security Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'How do you prevent Student A from viewing Student B’s submission by guessing its ID?',
                  options: [
                    'Check submission.internId === req.internProfile._id on the backend controller before returning data',
                    'Hide the link in React CSS only',
                    'Use auto-incrementing integers 1, 2, 3',
                    'Return 200 OK with empty CSS',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Authorization and ownership enforcement must happen inside the backend API handler.',
                },
              ],
            },
          },
          {
            title: 'Rate Limiting, Helmet CSP, CORS & Audit Logging',
            summary:
              'Configure defense-in-depth HTTP middleware and record traceable administrative actions.',
            durationMinutes: 35,
            content: `1. Protecting Auth Endpoints
Apply tighter rate limits on /api/auth/login and /api/auth/forgot-password than on general reads. Configure CORS allowlists strictly matching your deployed frontend domains.

2. Immutable Audit Logs
Log actorId, role, action, resourceType, resourceId, and timestamp whenever admins create accounts, change status, issue offer letters, or revoke certificates.`,
            resources: [
              { label: 'Express Security Best Practices', url: 'https://expressjs.com/en/advanced/best-practice-security.html', type: 'Link' },
            ],
            quiz: {
              title: 'Middleware Hardening Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which endpoints benefit most from strict per-IP rate limiting?',
                  options: [
                    'Login, forgot-password, and password-reset endpoints to block credential stuffing',
                    'Static CSS files only',
                    'Health checks exclusively',
                    'TypeScript compilation',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Authentication endpoints are primary targets for brute-force and credential-stuffing attacks.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Database Performance, Pagination & File Streaming',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Optimize queries with indexes and aggregations, implement clean pagination, and stream protected files.',
        outcomes: [
          'Eliminate N+1 queries with batching and aggregations',
          'Stream PDFs and uploaded files securely from GridFS',
        ],
        lessons: [
          {
            title: 'Indexing, Pagination & Avoiding N+1 Query Traps',
            summary:
              'Keep API response latency consistently fast as record counts scale.',
            durationMinutes: 35,
            content: `1. Avoiding N+1 Loops
Never run await Model.findOne() inside a .map() over 100 rows. Fetch all needed child docs in one batch query using { _id: { $in: ids } } and combine them via a JavaScript Map.

2. Clean Pagination Metadata
Accept page and limit query params (capped safely e.g. max 100) and return { items, pagination: { page, limit, total, totalPages } } using Promise.all([find().skip().limit(), countDocuments()]).`,
            resources: [
              { label: 'MongoDB Indexing Strategies', url: 'https://www.mongodb.com/docs/manual/indexes/', type: 'Link' },
            ],
            quiz: {
              title: 'Query Optimization Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is an N+1 query problem?',
                  options: [
                    'Running 1 query to fetch N parent records and then N separate queries inside a loop for related children',
                    'Adding 1 extra index to a collection',
                    'Using HTTPS port 443',
                    'Returning 201 status codes',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Batching child lookups via $in or aggregation pipelines eliminates N+1 round trips.',
                },
              ],
            },
          },
          {
            title: 'File Uploads, GridFS Streaming & Email Integrations',
            summary:
              'Validate uploads safely, stream binary buffers, and handle external SMTP/API failures honestly.',
            durationMinutes: 35,
            content: `1. Safe File Upload Controls
Restrict MIME types (PDF, PNG, DOCX), enforce file size limits in Multer, and store files in GridFS rather than ephemeral serverless local disks (which reset on deploy/cold start).

2. Honest External Service Error Handling
When sending SMTP emails or calling third-party APIs, check configuration upfront, use clear timeouts, and never claim an email was sent if transport fails.`,
            resources: [
              { label: 'MongoDB GridFS Guide', url: 'https://www.mongodb.com/docs/manual/core/gridfs/', type: 'Link' },
            ],
            quiz: {
              title: 'Uploads & Integrations Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should uploaded documents NOT be saved permanently to local container disk in serverless Node.js deployments?',
                  options: [
                    'Serverless function filesystems are ephemeral and reset across instances/deployments, losing uploaded files',
                    'Linux forbids saving PDFs to disk',
                    'Express deletes files after 1 second automatically',
                    'GridFS requires XML format',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Persistent shared storage (GridFS, S3, Vercel Blob) survives container restarts and scales horizontally.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Testing, Observability & Production Operations',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Verify entire API suites with Supertest, instrument health endpoints, and manage serverless/container execution.',
        outcomes: [
          'Write automated integration tests covering auth and edge cases',
          'Prepare APIs cleanly for cloud deployment',
        ],
        lessons: [
          {
            title: 'Integration Testing with Vitest, Supertest & Ephemeral DBs',
            summary:
              'Verify real HTTP endpoints, database writes, and permission boundaries before shipping.',
            durationMinutes: 35,
            content: `1. Testing Real Flows End-to-End
Test authentication, role rejection (403), invalid payload validation (400), ownership checks, and state-machine invariants against an isolated test MongoDB URI. Never run destructive test cleanups against production URIs!`,
            resources: [
              { label: 'Vitest Documentation', url: 'https://vitest.dev/guide/', type: 'Link' },
            ],
            quiz: {
              title: 'Backend E2E Testing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should automated backend test suites always target an isolated TEST_MONGODB_URI?',
                  options: [
                    'To ensure test setup/teardown drops never wipe or pollute real production or staging user records',
                    'Because local MongoDB does not support collections',
                    'To make tests slower',
                    'Because Vitest forbids Mongoose models',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Database isolation prevents accidental data loss during repeatable test runs.',
                },
              ],
            },
          },
          {
            title: 'Health Checks, Graceful Shutdown & Serverless Connection Reuse',
            summary:
              'Keep Node.js APIs reliable under traffic spikes and clean restarts.',
            durationMinutes: 30,
            content: `1. Actionable /api/health Endpoint
Verify database connectivity (mongoose.connection.readyState === 1) so load balancers and uptime monitors detect real outage states immediately.

2. Graceful Shutdown & Warm Pooling
Handle SIGTERM cleanly in conventional servers by stopping new connections and closing Mongoose sockets. In serverless environments, cache the connection promise globally across warm invocations.`,
            resources: [
              { label: 'Node.js Best Practices', url: 'https://github.com/goldbergyoni/nodebestpractices', type: 'Link' },
            ],
            quiz: {
              title: 'Production Reliability Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What makes a /api/health endpoint genuinely useful in production?',
                  options: [
                    'Checking real downstream dependencies like active MongoDB connection state instead of blindly returning static 200 OK',
                    'Returning the database password in plain JSON',
                    'Triggering database migrations on every ping',
                    'Sleeping 10 seconds before responding',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Health checks verify actual readiness so routing switches away from unhealthy instances.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-PY-101',
    title: 'Python Programming & Automation Engineering',
    category: 'Python Programming',
    level: 'Beginner',
    estimatedHours: 40,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Python Programming', 'Python', 'Python Developer'],
    description:
      'Build clean, idiomatic Python applications covering core data structures, OOP, file & API automation, FastAPI/Flask web services, databases, and pytest quality suites.',
    objectives: [
      'Write clean, PEP 8 compliant Python using virtual environments and type hints',
      'Master comprehensions, generators, exceptions, JSON/CSV processing, and OOP design',
      'Build REST services and CLI automation utilities integrating external APIs and SQL',
      'Write reliable automated unit and integration tests using pytest',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Typed Python CLI Data Processor & File Automator',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Build a Python CLI tool using argparse, dataclasses, logging, and pathlib to clean and summarize structured CSV/JSON datasets.',
        instructions:
          '1. Organize project with pyproject.toml/requirements.txt and venv.\n2. Handle malformed files cleanly with structured exceptions.\n3. Output clean JSON summary report.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Clean type hints and modular functions',
          'No hardcoded local absolute paths',
          'Proper logging and error handling',
        ],
      },
      {
        title: 'Task 2: FastAPI REST Service with Pydantic Validation',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Develop a modular FastAPI service with Pydantic models, structured CRUD endpoints, and interactive OpenAPI docs.',
        instructions:
          '1. Define request/response schemas with Pydantic.\n2. Implement filtering, pagination, and proper HTTPException codes.\n3. Add environment-based config loading.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Clean Pydantic model validation',
          'Consistent HTTP error responses',
          'Modular router/service layout',
        ],
      },
      {
        title: 'Task 3: Full Pytest Suite & Automated Python Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver an end-to-end Python automation or API service with comprehensive automated test coverage in pytest.',
        instructions:
          '1. Write pytest fixtures and parameterized test cases.\n2. Verify edge cases and failure recovery paths.\n3. Submit GitHub repository with clear setup commands.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Comprehensive passing pytest suite',
          'Clean readable Pythonic implementation',
          'Complete documentation',
        ],
      },
    ],
    modules: [
      {
        title: 'Python Core, Environments & Idiomatic Data Structures',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Write clean Python using virtual environments, built-in collections, comprehensions, and type hints.',
        outcomes: [
          'Manage isolated dependencies cleanly',
          'Choose lists, dicts, sets, and tuples appropriately for speed and clarity',
        ],
        lessons: [
          {
            title: 'Virtual Environments, Data Structures & Context Managers',
            summary:
              'Avoid global package conflicts and write leak-free Python file and resource code.',
            durationMinutes: 35,
            content: `1. Dependency Isolation with venv
Never install project libraries globally into system Python. Run python -m venv .venv, activate it, and freeze dependencies in requirements.txt or pyproject.toml.

2. Choosing the Right Collection
- list: Ordered mutable sequence.
- dict / set: Hash-backed O(1) key/membership lookups (avoid "if item in huge_list").
- tuple: Fixed immutable grouping of values.

3. Safe File I/O with Context Managers
Always open files using "with open(path, encoding='utf-8') as f:" so handles close reliably even if an exception occurs mid-read.`,
            resources: [
              { label: 'Official Python Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'Link' },
            ],
            quiz: {
              title: 'Core Python Assessment',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should file operations use Python "with open(...) as f:" context managers?',
                  options: [
                    'They automatically flush and close the file handle even if an exception occurs inside the block',
                    'They convert text files into ZIP archives',
                    'They bypass OS file permissions',
                    'They disable UTF-8 encoding',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Context managers guarantee deterministic resource cleanup on both normal exit and exceptions.',
                },
                {
                  question: 'Which Python collection provides O(1) average-case lookup for checking if an ID exists?',
                  options: ['list', 'tuple', 'set / dict', 'string'],
                  correctOptionIndex: 2,
                  explanation: 'Sets and dictionaries use hash tables for constant-time average lookups.',
                },
              ],
            },
          },
          {
            title: 'Type Hints, Comprehensions, Generators & Logging',
            summary:
              'Write self-documenting, memory-efficient Python code with structured logging instead of bare print statements.',
            durationMinutes: 35,
            content: `1. Type Hints & Dataclasses
Annotate function parameters and return types (def parse_users(raw: list[dict]) -> list[User]:). Use @dataclass to replace boilerplate __init__ classes cleanly.

2. Generators for Large Files
Use generator expressions or yield when streaming large CSV/log files so memory stays constant instead of loading gigabytes into RAM.

3. Structured Logging
Configure Python's logging module with severity levels (INFO, WARNING, ERROR) rather than scattering debug print() calls.`,
            resources: [
              { label: 'Real Python: Type Checking Guide', url: 'https://realpython.com/python-type-checking/', type: 'Link' },
            ],
            quiz: {
              title: 'Pythonic Patterns Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why use a generator (yield) instead of building a full list when processing a 5 GB log file line by line?',
                  options: [
                    'Generators yield one item at a time using O(1) memory instead of holding the entire file in RAM',
                    'Generators automatically store files in MongoDB',
                    'Lists cannot store strings',
                    'Generators skip lines randomly',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Lazy iteration streams unbounded input safely within tight memory limits.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Object-Oriented Python, Modules & Error Handling',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Design clean packages, custom domain exceptions, file-path portability (pathlib), and resilient external HTTP clients.',
        outcomes: [
          'Structure multi-module Python packages cleanly',
          'Handle network/file errors explicitly without broad bare except blocks',
        ],
        lessons: [
          {
            title: 'Clean Exception Handling, Pathlib & Package Structure',
            summary:
              'Never write silent "except: pass" blocks and keep paths cross-platform using pathlib.',
            durationMinutes: 30,
            content: `1. Specific Exceptions Over Bare Except
Catch explicit exception types (FileNotFoundError, ValueError, httpx.TimeoutException) and log clear context. Swallowing KeyboardInterrupt or bugs with bare "except:" hides real failures.

2. Portable Paths with pathlib.Path
Replace brittle string concatenation ("data/" + filename) with Path("data") / filename so scripts run reliably across Linux, macOS, and Windows.`,
            resources: [
              { label: 'Python pathlib Documentation', url: 'https://docs.python.org/3/library/pathlib.html', type: 'Link' },
            ],
            quiz: {
              title: 'Python Reliability Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why is writing "except Exception: pass" considered an anti-pattern?',
                  options: [
                    'It silently hides unexpected bugs and data corruption without logging or failing cleanly',
                    'Python forbids the pass keyword inside functions',
                    'It speeds up CPU loops too much',
                    'It deletes imported modules',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Catching and ignoring all exceptions makes failures invisible and nearly impossible to debug.',
                },
              ],
            },
          },
          {
            title: 'Consuming External REST APIs & Writing CLI Utilities',
            summary:
              'Automate workflows safely with timeouts, retries, environment config, and clean CLI flags.',
            durationMinutes: 35,
            content: `1. Safe HTTP Client Habits
Always pass explicit timeouts (e.g., requests.get(url, timeout=10)), call response.raise_for_status(), and load API keys via os.environ (never hardcoded in source).

2. Polished CLI Tools
Use argparse or Typer to support --input, --output, and --dry-run flags with clear --help descriptions.`,
            resources: [
              { label: 'HTTPX / Requests Quickstart', url: 'https://www.python-httpx.org/', type: 'Link' },
            ],
            quiz: {
              title: 'Python Automation Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What can happen if an HTTP request in a Python script omits a timeout parameter?',
                  options: [
                    'The script can hang indefinitely if the remote server stops responding or stalls mid-connection',
                    'The server returns 200 OK faster',
                    'SSL certificates auto-renew',
                    'JSON automatically converts to CSV',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Without explicit network timeouts, hung sockets block worker processes forever.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Web APIs with FastAPI & Database Persistence',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Build fast, validated REST APIs in Python using FastAPI, Pydantic v2, and SQL/NoSQL drivers.',
        outcomes: [
          'Validate input/output contracts with Pydantic schemas',
          'Connect FastAPI endpoints safely to persistent databases',
        ],
        lessons: [
          {
            title: 'FastAPI Routing, Pydantic Validation & Dependency Injection',
            summary:
              'Create type-safe APIs with automatic OpenAPI documentation and clean request validation.',
            durationMinutes: 40,
            content: `1. Pydantic Contracts at the Boundary
Define clear BaseModel classes for Create/Update/Response payloads. FastAPI automatically validates JSON bodies, converts valid types, generates interactive /docs, and strips unrequested internal fields in response_model.

2. Clean Error Responses
Raise HTTPException(status_code=404, detail="...") explicitly for missing resources rather than returning null.`,
            resources: [
              { label: 'FastAPI Official Documentation', url: 'https://fastapi.tiangolo.com/', type: 'Link' },
              { label: 'Pydantic v2 Docs', url: 'https://docs.pydantic.dev/latest/', type: 'Document' },
            ],
            quiz: {
              title: 'FastAPI & Pydantic Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What happens automatically when an incoming JSON payload violates a FastAPI Pydantic schema?',
                  options: [
                    'FastAPI silently converts errors to strings',
                    'FastAPI automatically rejects the request with a structured 422 Unprocessable Entity validation error',
                    'The Python interpreter crashes',
                    'All endpoints return 200 OK',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Pydantic enforces request contracts at the boundary and emits detailed validation errors.',
                },
              ],
            },
          },
          {
            title: 'Database Persistence & Parameterized Queries in Python',
            summary:
              'Avoid SQL injection and manage database sessions safely using context managers/dependencies.',
            durationMinutes: 35,
            content: `1. Never Format User Strings into SQL
Never use f"SELECT * FROM users WHERE email = '{email}'". Always pass bound parameters via SQLAlchemy ORM or parameterized cursor queries (cursor.execute("... WHERE email = %s", (email,))).

2. Session Lifecycle
Inject DB sessions per request via FastAPI Depends(get_db) so connections close cleanly in finally blocks.`,
            resources: [
              { label: 'SQLAlchemy 2.0 Tutorial', url: 'https://docs.sqlalchemy.org/en/20/tutorial/', type: 'Link' },
            ],
            quiz: {
              title: 'Python Database Security Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must Python SQL queries never use f-strings with user input?',
                  options: [
                    'String interpolation opens critical SQL injection vulnerabilities where attackers alter query logic',
                    'Python f-strings cannot hold SQL keywords',
                    'SQLAlchemy rejects lowercase strings',
                    'Databases automatically cache f-strings forever',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Bound parameters ensure untrusted strings are strictly treated as scalar data values.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Automated Testing with Pytest & Code Quality Tooling',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Verify Python code automatically using pytest fixtures, mocking, Ruff linting, and CI checks.',
        outcomes: [
          'Write concise pytest unit and FastAPI TestClient integration tests',
          'Enforce formatting and static checks with Ruff/Mypy',
        ],
        lessons: [
          {
            title: 'Pytest Fixtures, Parametrize & Mocking External Services',
            summary:
              'Write clean, repeatable tests covering edge cases without repeating setup code.',
            durationMinutes: 35,
            content: `1. Reusable Fixtures & Parametrize
Use @pytest.fixture to provision temporary directories (tmp_path) or FastAPI TestClient instances cleanly. Use @pytest.mark.parametrize to test 10 edge cases with one clear test function.

2. Mocking External APIs with monkeypatch
Keep unit tests fast and offline-safe by monkeypatching HTTP calls or clock functions cleanly instead of hitting external paid endpoints on every test run.`,
            resources: [
              { label: 'Pytest Official Documentation', url: 'https://docs.pytest.org/', type: 'Link' },
            ],
            quiz: {
              title: 'Pytest Mastery Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What does @pytest.mark.parametrize allow you to do cleanly?',
                  options: [
                    'Run one test function across multiple distinct input/expected-output combinations without duplicating code',
                    'Deploy Python packages to Heroku',
                    'Disable assertions inside CI',
                    'Convert JSON into PNG charts',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Parametrized tests express boundary cases concisely and report each failing case individually.',
                },
              ],
            },
          },
          {
            title: 'Packaging, Linting with Ruff & Production Checklists',
            summary:
              'Keep repositories clean, documented, and ready for team collaboration and CI/CD.',
            durationMinutes: 25,
            content: `1. Clean Repository Standards
Run ruff check and ruff format before committing. Provide an up-to-date README showing Python version, venv setup, .env.example variables, and exact test/start commands.`,
            resources: [
              { label: 'Ruff Python Linter & Formatter', url: 'https://docs.astral.sh/ruff/', type: 'Link' },
            ],
            quiz: {
              title: 'Python Code Quality Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which files should ALWAYS be excluded via .gitignore in Python projects?',
                  options: [
                    '.venv/, __pycache__/, and real .env files containing secrets',
                    'README.md and src/ source files',
                    'tests/ directory',
                    'requirements.txt',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Virtualenvs, bytecode caches, and local secrets must stay out of Git history.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-JV-101',
    title: 'Java Programming & Spring Boot Enterprise APIs',
    category: 'Java Programming',
    level: 'Intermediate',
    estimatedHours: 46,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Java Programming', 'Java', 'Spring Boot', 'Java Developer'],
    description:
      'Master modern Java (OOP, Collections, Streams, Records, Concurrency), Maven/Gradle tooling, Spring Boot REST controllers, JPA/Hibernate persistence, security, and JUnit 5 testing.',
    objectives: [
      'Apply SOLID OOP principles, generics, Java Streams, Records, and Optional cleanly',
      'Build Spring Boot REST services with layered Controller -> Service -> Repository design',
      'Persist relational data using Spring Data JPA, DTO mapping, and Bean Validation',
      'Secure APIs and write automated tests thoroughly using JUnit 5 and Mockito',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: OOP Domain Library & Java Streams Processor',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Implement an immutable record/class hierarchy using Collections, Generics, Optional, and Stream pipelines.',
        instructions:
          '1. Model clean interfaces and domain exceptions.\n2. Process datasets with Stream filters/collectors.\n3. Add JUnit 5 unit tests.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Clean OOP encapsulation and SOLID design',
          'Null-safe Optional handling',
          'Passing JUnit 5 tests',
        ],
      },
      {
        title: 'Task 2: Spring Boot CRUD API with Bean Validation & @ControllerAdvice',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Build a Spring Boot service exposing validated REST DTOs backed by Spring Data JPA.',
        instructions:
          '1. Never expose JPA @Entity classes directly in controller responses; map clean DTOs.\n2. Handle exceptions globally with @RestControllerAdvice.\n3. Document endpoints.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'DTO separation from persistence entities',
          'Proper Jakarta Bean Validation',
          'Clean HTTP error handler',
        ],
      },
      {
        title: 'Task 3: Secured Spring Boot Capstone with JUnit & Integration Tests',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver a Spring Boot microservice featuring role-based security, relational queries, and automated tests.',
        instructions:
          '1. Configure role-protected endpoints.\n2. Write Mockito unit tests + SpringBootTest integration checks.\n3. Submit GitHub repo with Maven/Gradle instructions.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Verified RBAC enforcement',
          'Clean passing test suite',
          'Production-ready layering',
        ],
      },
    ],
    modules: [
      {
        title: 'Modern Java Core, SOLID OOP & Collections',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Build rock-solid Java fundamentals across interfaces, immutability, generics, and Collections.',
        outcomes: [
          'Design decoupled interfaces following SOLID principles',
          'Select ArrayList, HashMap, LinkedHashMap, and HashSet accurately',
        ],
        lessons: [
          {
            title: 'SOLID OOP Design, Immutability & Java Records',
            summary:
              'Write predictable, bug-resistant domain classes using encapsulation, interfaces, and immutable Records.',
            durationMinutes: 35,
            content: `1. Programming to Interfaces
Declare parameters and fields using interfaces (List<User>, PaymentGateway) rather than concrete implementations (ArrayList<User>), making business logic easy to test and swap.

2. Immutable Data Carriers with Java Records
For DTOs and value objects, prefer Java records (public record InternSummaryDTO(String code, String name) {}) to gain immutability, equals/hashCode, and concise syntax automatically.`,
            resources: [
              { label: 'Dev.java Official Java Learning Portal', url: 'https://dev.java/learn/', type: 'Link' },
            ],
            quiz: {
              title: 'Java OOP & Records Check',
              passingScore: 70,
              questions: [
                {
                  question: 'Why are Java "record" types ideal for API request and response DTOs?',
                  options: [
                    'They provide concise immutable fields along with automatic constructor, getters, equals, hashCode, and toString',
                    'They disable type safety at compile time',
                    'They store data directly in browser localStorage',
                    'They allow mutable global state',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Records eliminate DTO boilerplate while guaranteeing shallow immutability.',
                },
              ],
            },
          },
          {
            title: 'Collections, Generics, Optional & Stream API',
            summary:
              'Replace verbose nested loops and NullPointerExceptions with clean Optional and Stream pipelines.',
            durationMinutes: 40,
            content: `1. Eliminating NullPointerExceptions with Optional
Return Optional<Intern> from repository or service lookups that might find zero matches instead of returning raw null.

2. Clean Streams Without Side Effects
Use .stream().filter(...).map(...).toList() for clean transformations. Keep lambda blocks concise and never mutate external shared lists inside parallel streams.`,
            resources: [
              { label: 'Oracle Java Streams Guide', url: 'https://dev.java/learn/api/streams/', type: 'Link' },
            ],
            quiz: {
              title: 'Modern Java Streams Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the primary purpose of java.util.Optional<T> as a return type?',
                  options: [
                    'Making every variable global',
                    'Explicitly signaling that a value may be absent so callers handle missing cases safely without NullPointerExceptions',
                    'Speeding up Maven compilation',
                    'Replacing all arrays with strings',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Optional communicates potential absence directly in the method signature.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Spring Boot Architecture, Dependency Injection & REST APIs',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Understand IoC containers, constructor injection, Bean Validation, and global exception handling.',
        outcomes: [
          'Wire beans cleanly with constructor injection',
          'Standardize API error responses using @RestControllerAdvice',
        ],
        lessons: [
          {
            title: 'Spring IoC Container, Constructor Injection & RestControllers',
            summary:
              'Understand how Spring manages service lifecycles and clean REST routing.',
            durationMinutes: 40,
            content: `1. Constructor Injection Over Field @Autowired
Mark dependencies private final and accept them via constructor. Spring injects them automatically, dependencies cannot be null, and plain unit tests can instantiate your service without starting Spring!

2. Validated DTO Boundaries
Annotate request DTOs with @NotBlank, @Email, @Min/@Max and validate via @Valid inside @RestController methods.`,
            resources: [
              { label: 'Spring Boot Official Guides', url: 'https://spring.io/guides', type: 'Link' },
            ],
            quiz: {
              title: 'Spring Boot Architecture Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why is constructor injection preferred over field @Autowired injection in Spring Boot services?',
                  options: [
                    'Allows dependencies to be final, enforces required wiring at startup, and simplifies plain unit testing',
                    'Disables HTTP routing',
                    'Removes the need for classes',
                    'Forces static methods everywhere',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Constructor injection makes required collaborators explicit and easy to mock in unit tests.',
                },
              ],
            },
          },
          {
            title: 'Global Exception Handling with @RestControllerAdvice',
            summary:
              'Return uniform ProblemDetail / JSON error structures across all endpoints cleanly.',
            durationMinutes: 30,
            content: `1. Centralizing Error Translation
Instead of repeating try/catch in every controller, throw clear domain exceptions (ResourceNotFoundException, DuplicateCodeException) from services and map them in @RestControllerAdvice to clean 404/409/400 JSON payloads.`,
            resources: [
              { label: 'Spring Web MVC Error Handling Docs', url: 'https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-exceptionhandler.html', type: 'Link' },
            ],
            quiz: {
              title: 'Spring Exception Handling Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the main advantage of @RestControllerAdvice in Spring Boot?',
                  options: [
                    'Provides one global handler converting domain and validation exceptions into consistent HTTP error JSON across all controllers',
                    'Disables database transactions',
                    'Generates frontend Tailwind classes',
                    'Replaces Maven repositories',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Global advice avoids duplicated try/catch boilerplate and ensures uniform error formats.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Spring Data JPA, Transactions & Relational Persistence',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Persist data safely with JPA entities, DTO projections, @Transactional boundaries, and schema migrations.',
        outcomes: [
          'Avoid LazyInitializationException and N+1 entity fetching',
          'Use Flyway/Liquibase migrations rather than ddl-auto=update in production',
        ],
        lessons: [
          {
            title: 'Entity vs DTO Separation & Avoiding JPA N+1 Traps',
            summary:
              'Never serialize raw @Entity models over JSON and prevent hidden lazy-loading query storms.',
            durationMinutes: 40,
            content: `1. Keep @Entity Strictly Inside Persistence/Service Layers
Serializing JPA entities directly risks infinite JSON recursion (@OneToMany <-> @ManyToOne) and leaks internal fields. Always map to immutable response DTOs.

2. Fetching Relations Cleanly
Prefer FetchType.LAZY on @ManyToOne / @OneToMany associations and use JOIN FETCH or @EntityGraph in repository queries when child attributes are explicitly needed.`,
            resources: [
              { label: 'Spring Data JPA Reference Docs', url: 'https://docs.spring.io/spring-data/jpa/reference/', type: 'Link' },
            ],
            quiz: {
              title: 'Spring Data JPA Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should controllers return DTOs instead of raw JPA @Entity objects?',
                  options: [
                    'Prevents accidental lazy-loading serialization failures, bidirectional JSON loops, and exposing internal database columns',
                    'JPA entities cannot store integers',
                    'DTOs disable HTTP GET methods',
                    'Entities bypass Java typing',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Decoupling API DTOs from database entities keeps contracts safe and evolvable.',
                },
              ],
            },
          },
          {
            title: '@Transactional Boundaries & Schema Migrations (Flyway)',
            summary:
              'Guarantee atomic multi-table updates and version-controlled production schema changes.',
            durationMinutes: 30,
            content: `1. Declarative @Transactional Methods
Place @Transactional on service methods performing multi-repository writes so any runtime exception rolls back partial inserts atomically. Use @Transactional(readOnly = true) on read queries for optimization.

2. Versioned Migrations
In production, set spring.jpa.hibernate.ddl-auto=validate and manage schema evolution safely via Flyway or Liquibase SQL migrations.`,
            resources: [
              { label: 'Flyway Database Migrations Guide', url: 'https://documentation.red-gate.com/fd', type: 'Link' },
            ],
            quiz: {
              title: 'Transactions & Migrations Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why avoid hibernate.ddl-auto=create or update in production databases?',
                  options: [
                    'Auto-DDL cannot safely manage complex production data migrations or rollbacks and risks accidental data drops',
                    'Hibernate only supports CSV files',
                    'Flyway deletes tables every restart',
                    'Read-only queries stop working',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Explicit versioned migration scripts keep production schemas predictable and auditable.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Spring Security, JUnit 5 & Production Packaging',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Protect endpoints with stateless auth, write Mockito + JUnit 5 suites, and package Spring Boot cleanly.',
        outcomes: [
          'Enforce role permissions cleanly across endpoints',
          'Test services and web controllers systematically with JUnit 5 & MockMvc',
        ],
        lessons: [
          {
            title: 'Securing REST APIs with Stateless Authentication & BCrypt',
            summary:
              'Configure SecurityFilterChain cleanly with BCryptPasswordEncoder and role guards.',
            durationMinutes: 35,
            content: `1. Stateless Security Filter Chain
Configure SessionCreationPolicy.STATELESS for REST APIs, validate signed JWT tokens inside a OncePerRequestFilter, hash passwords with BCryptPasswordEncoder, and enforce @PreAuthorize("hasRole('ADMIN')") on privileged methods.`,
            resources: [
              { label: 'Spring Security Architecture Docs', url: 'https://docs.spring.io/spring-security/reference/', type: 'Link' },
            ],
            quiz: {
              title: 'Spring Security Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which SessionCreationPolicy should stateless JWT REST APIs configure in Spring Security?',
                  options: ['ALWAYS', 'STATELESS', 'IF_REQUIRED', 'NEVER_LOGOUT'],
                  correctOptionIndex: 1,
                  explanation: 'STATELESS ensures Spring Security never creates HTTP server sessions for token-authenticated APIs.',
                },
              ],
            },
          },
          {
            title: 'Unit & Slice Testing with JUnit 5, Mockito & MockMvc',
            summary:
              'Achieve fast unit tests for service logic and realistic HTTP tests for controllers.',
            durationMinutes: 35,
            content: `1. Fast Service Unit Tests
Use @ExtendWith(MockitoExtension.class) with @Mock repositories and @InjectMocks service instances for millisecond feedback without booting full application context.

2. Controller & Full Integration Tests
Use @WebMvcTest with MockMvc to assert exact validation 400s, security 403s, and JSON payload contracts, plus Actuator /actuator/health checks for production readiness.`,
            resources: [
              { label: 'JUnit 5 User Guide', url: 'https://junit.org/junit5/docs/current/user-guide/', type: 'Link' },
            ],
            quiz: {
              title: 'Java Testing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the main advantage of @WebMvcTest vs booting @SpringBootTest for controller contract tests?',
                  options: [
                    'Loads only the web/security slice so HTTP status and JSON validation tests run significantly faster',
                    'Skips all HTTP serialization checks',
                    'Connects directly to production databases',
                    'Disables JUnit assertions',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Spring Boot test slices isolate web routing and validation rapidly without loading unrelated beans.',
                },
              ],
            },
          },
        ],
      },
    ],
  },
];
