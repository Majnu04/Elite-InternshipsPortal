import { ICourseTaskBlueprint } from '../models/Course';
import { IQuizQuestion } from '../models/Lesson';

export interface LessonSeed {
  title: string;
  summary: string;
  durationMinutes: number;
  content: string;
  resources: { label: string; url: string; type: 'Link' | 'Document' | 'Video' }[];
  quiz: {
    title: string;
    passingScore: number;
    questions: IQuizQuestion[];
  };
}

export interface ModuleSeed {
  title: string;
  weekLabel: string;
  description: string;
  outcomes: string[];
  lessons: LessonSeed[];
}

export interface CourseSeed {
  code: string;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  durationWeeks: number;
  internshipPeriodLabel: string;
  targetDomains: string[];
  description: string;
  objectives: string[];
  taskBlueprints: ICourseTaskBlueprint[];
  modules: ModuleSeed[];
}

export const OFFICIAL_DOMAIN_COURSES: CourseSeed[] = [
  {
    code: 'EDS-FE-101',
    title: 'Frontend Engineering & Modern React UI Systems',
    category: 'Frontend Development',
    level: 'Intermediate',
    estimatedHours: 40,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Frontend Development', 'Frontend', 'React', 'UI Developer'],
    description:
      'Build accessible, high-performance web interfaces using HTML5 semantics, Tailwind CSS, TypeScript, React, React Router, TanStack Query, and component testing.',
    objectives: [
      'Craft semantic, WCAG-accessible, mobile-first layouts using Tailwind CSS and Flexbox/Grid',
      'Build reusable typed React components, custom hooks, and multi-page SPA routing',
      'Integrate REST APIs cleanly with TanStack Query caching, optimistic feedback, and Zod forms',
      'Optimize bundle size, eliminate unnecessary re-renders, and verify UI flows',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Accessible Component Library & Design Tokens',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Build reusable responsive Modal, Table, Badge, Form Input, and Navigation Drawer components in React + TypeScript.',
        instructions: '1. Support keyboard Escape close and focus visibility.\n2. Ensure zero horizontal overflow down to 360px viewport width.\n3. Document props cleanly with TypeScript.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Semantic HTML and keyboard accessibility', 'Clean TypeScript prop interfaces', 'Responsive mobile/tablet/desktop layout'],
      },
      {
        title: 'Task 2: API-Driven Multi-Filter Dashboard & Validated Forms',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Connect a searchable, paginated data view to live API endpoints using TanStack Query + React Hook Form + Zod.',
        instructions: '1. Handle loading, empty, and error UI states.\n2. Implement URL/query-driven pagination and search.\n3. Validate form inputs cleanly before submission.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Reliable cache invalidation on mutations', 'Clear error feedback without crashes', 'Strict Zod schema validation'],
      },
      {
        title: 'Task 3: Production Frontend Capstone & Lighthouse Optimization',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver a polished, route-protected React web application deployed live with code-splitting and clean error boundaries.',
        instructions: '1. Implement React Router lazy routes and protected role views.\n2. Run production build (tsc -b && vite build) with zero warnings.\n3. Submit GitHub repository and live deployed URL.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Complete end-to-end UX polish', 'Fast responsive interaction across devices', 'Live deployed URL verified'],
      },
    ],
    modules: [
      {
        title: 'Semantic HTML, Responsive CSS & TypeScript UI Foundations',
        weekLabel: 'Weeks 1 – 4',
        description: 'Master layout systems, accessibility attributes, and strongly typed React UI components.',
        outcomes: ['Build mobile-first interfaces cleanly', 'Prevent runtime UI crashes with strict TypeScript'],
        lessons: [
          {
            title: 'Semantic HTML5, Accessibility (A11y) & Responsive Flexbox/Grid',
            summary: 'Structure interfaces that work smoothly for keyboard users, screen readers, and all screen sizes.',
            durationMinutes: 35,
            content: 'Use native <button>, <nav>, <main>, <label htmlFor>, and aria-labels rather than clickable <div> tags. Build mobile-first layouts starting at 360px using Flexbox and CSS Grid breakpoints.',
            resources: [
              { label: 'MDN Web Docs: Accessibility Basics', url: 'https://developer.mozilla.org/en-US/docs/Learn/Accessibility', type: 'Link' },
              { label: 'Tailwind CSS Grid & Flex Docs', url: 'https://tailwindcss.com/docs/grid-template-columns', type: 'Document' },
            ],
            quiz: {
              title: 'UI Semantics & Responsiveness Check',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should interactive actions use native <button> elements instead of <div> click handlers?',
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
                  question: 'What does mobile-first responsive CSS mean?',
                  options: [
                    'Building desktop-only layouts and hiding mobile features',
                    'Designing base styles for small screens first and adding min-width breakpoints for larger screens',
                    'Forcing horizontal scrollbars on phones',
                    'Removing all images on tablets',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Mobile-first avoids overriding complex desktop grids down into tiny viewports.',
                },
              ],
            },
          },
          {
            title: 'React Hooks, Custom Hooks & Component Composition',
            summary: 'Avoid giant monolithic components by extracting clean custom hooks and reusable wrappers.',
            durationMinutes: 35,
            content: 'Keep components single-purpose. Extract repeated fetch/debounce/pagination logic into custom hooks, derive computed values during render instead of redundant useEffect calls, and lift shared state thoughtfully.',
            resources: [
              { label: 'React Official Guide: Reusing Logic with Custom Hooks', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks', type: 'Link' },
            ],
            quiz: {
              title: 'React Composition Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'How should derived values (like filtered list counts) typically be computed in React?',
                  options: [
                    'Calculated directly during render (or via useMemo if expensive) rather than duplicated in extra useState + useEffect',
                    'Stored in browser cookies',
                    'Updated inside setInterval every 100ms',
                    'Always sent to an external database first',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Computing derived data during render prevents out-of-sync state and unnecessary double renders.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'API Integration, Routing & Performance Optimization',
        weekLabel: 'Weeks 5 – 12',
        description: 'Connect SPAs reliably with TanStack Query, React Router, and Vite production builds.',
        outcomes: ['Manage server cache & mutations cleanly', 'Implement role-aware SPA routing and code splitting'],
        lessons: [
          {
            title: 'Data Fetching with TanStack Query & Form Schemas with Zod',
            summary: 'Keep UI synchronized with server state using automatic caching, retries, and typed form schemas.',
            durationMinutes: 40,
            content: 'Configure QueryClient defaults cleanly, structure deterministic queryKey arrays with filters, invalidate stale keys after POST/PATCH/DELETE mutations, and validate form inputs with Zod.',
            resources: [
              { label: 'TanStack Query Docs', url: 'https://tanstack.com/query/latest', type: 'Link' },
              { label: 'React Hook Form + Zod Guide', url: 'https://react-hook-form.com/get-started', type: 'Document' },
            ],
            quiz: {
              title: 'Query Caching & Forms Check',
              passingScore: 70,
              questions: [
                {
                  question: 'Why include filter parameters inside queryKey like ["interns", search, page]?',
                  options: [
                    'So TanStack Query caches and refetches each distinct filter combination independently',
                    'To encrypt the URL path',
                    'Because JavaScript arrays require 3 items',
                    'To bypass authentication tokens',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'TanStack Query triggers fetches and isolates cache entries based on changes to queryKey values.',
                },
              ],
            },
          },
          {
            title: 'React Router Guards & Production Bundle Performance',
            summary: 'Protect routes cleanly on the client while optimizing load speed with lazy imports.',
            durationMinutes: 30,
            content: 'Use ProtectedRoute wrappers checking authenticated user roles while remembering true security lives on backend APIs. Configure SPA fallbacks in deployment routing so nested URLs never 404 on browser refresh.',
            resources: [
              { label: 'React Router Official Docs', url: 'https://reactrouter.com/', type: 'Link' },
            ],
            quiz: {
              title: 'Routing & Deployment Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What happens if an SPA lacks a catch-all rewrite to index.html when hosted in production?',
                  options: [
                    'Refreshing a deep route like /student/courses returns a 404 Not Found from the static file host',
                    'React renders twice faster',
                    'Tailwind CSS stops compiling',
                    'Cookies are encrypted automatically',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Static hosts need fallback rewrites to /index.html so React Router handles deep-linked paths.',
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
    estimatedHours: 42,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Backend Development', 'Backend', 'Node.js', 'API Development'],
    description:
      'Design and engineer resilient REST APIs with Node.js, Express, TypeScript, MongoDB/PostgreSQL, authentication, rate limiting, caching, and automated testing.',
    objectives: [
      'Architect modular route -> validator -> controller -> service -> database layers',
      'Implement secure JWT auth, bcrypt hashing, RBAC, and defense against IDOR & injection',
      'Design transactional data mutations, indexes, pagination, and audit trails',
      'Build background processing patterns, health checks, and Supertest E2E verification',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Layered REST API Boilerplate & Zod Validation',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Create an Express + TypeScript API server with Helmet, CORS, rate limiting, /api/health, and Zod middleware.',
        instructions: '1. Configure structured environment loading without committed secrets.\n2. Add centralized error classes and asyncHandler.\n3. Verify 400 validation errors return clear field messages.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Zero unvalidated req.body fields', 'Clean middleware separation', 'Working health check endpoint'],
      },
      {
        title: 'Task 2: Auth, RBAC & Document Ownership Service',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Implement login, password reset flow, role guards, and strict owner-only resource access.',
        instructions: '1. Hash passwords with bcrypt (12 rounds).\n2. Enforce ADMIN vs STUDENT role access on routes.\n3. Add audit logging for sensitive state changes.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['IDOR protection verified', 'Zero plaintext secrets or hashes exposed in JSON responses', 'Audit logs capture actor and action'],
      },
      {
        title: 'Task 3: Paginated Analytics API & Integration Test Suite',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver indexed database aggregations, pagination endpoints, and full Vitest + Supertest integration coverage.',
        instructions: '1. Build dynamic dashboard aggregation queries.\n2. Implement limit/page pagination metadata.\n3. Pass automated integration tests covering happy paths and 401/403 security boundaries.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Efficient indexed queries', 'Complete E2E test suite passing', 'Clean API documentation'],
      },
    ],
    modules: [
      {
        title: 'REST API Design, Validation & Security Hardening',
        weekLabel: 'Weeks 1 – 6',
        description: 'Learn REST semantics, status codes, Zod input schemas, rate limiting, and JWT/RBAC security.',
        outcomes: ['Design predictable REST endpoints', 'Defend APIs against IDOR, brute-force, and injection'],
        lessons: [
          {
            title: 'RESTful Resource Design, Status Codes & Input Validation',
            summary: 'Design intuitive API contracts using semantic HTTP methods and strict server-side Zod validation.',
            durationMinutes: 35,
            content: 'Use nouns for collections (/api/interns, /api/courses), proper status codes (201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict), and whitelist validated fields instead of blindly passing req.body to Mongoose updates.',
            resources: [
              { label: 'REST API Naming & Best Practices', url: 'https://restfulapi.net/', type: 'Link' },
              { label: 'Express Security Best Practices', url: 'https://expressjs.com/en/advanced/best-practice-security.html', type: 'Document' },
            ],
            quiz: {
              title: 'REST & Validation Quiz',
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
              ],
            },
          },
          {
            title: 'Rate Limiting, CORS Allowlists & Audit Logging',
            summary: 'Protect login/reset endpoints from abuse and record immutable audit trails for admin operations.',
            durationMinutes: 35,
            content: 'Apply strict rate limits on /api/auth/login and password-reset endpoints. Configure CORS to allow only explicit frontend origins with credentials when needed, and write AuditLog entries whenever critical records are created, modified, or revoked.',
            resources: [
              { label: 'OWASP API Security Top 10', url: 'https://owasp.org/API-Security/', type: 'Link' },
            ],
            quiz: {
              title: 'API Hardening Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which endpoints benefit most from strict per-IP rate limiting?',
                  options: [
                    'Login, forgot-password, and password-reset endpoints to block credential stuffing',
                    'Static CSS files only',
                    'Only internal TypeScript compilation',
                    'Health checks exclusively',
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
        title: 'Database Performance, Pagination & Automated Testing',
        weekLabel: 'Weeks 7 – 12',
        description: 'Build paginated list queries, compound indexes, and automated Supertest verification suites.',
        outcomes: ['Implement fast indexed pagination', 'Write realistic Supertest API test suites'],
        lessons: [
          {
            title: 'Indexing, Pagination & Avoiding N+1 Query Traps',
            summary: 'Keep response times sub-100ms as database collections grow to tens of thousands of documents.',
            durationMinutes: 35,
            content: 'Never query inside a loop (N+1 anti-pattern). Use $in batch queries, .populate() selectively, MongoDB .aggregate() pipelines for dashboard counts, and skip/limit or cursor pagination with total counts.',
            resources: [
              { label: 'MongoDB Indexing Strategies', url: 'https://www.mongodb.com/docs/manual/indexes/', type: 'Link' },
            ],
            quiz: {
              title: 'Database Performance Quiz',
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
        ],
      },
    ],
  },

  {
    code: 'EDS-PY-101',
    title: 'Python Programming & Automation Engineering',
    category: 'Python Programming',
    level: 'Beginner',
    estimatedHours: 38,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Python Programming', 'Python', 'Python Developer'],
    description:
      'Build clean, idiomatic Python applications covering core data structures, OOP, file & API automation, FastAPI/Flask web services, and pytest quality suites.',
    objectives: [
      'Write clean, PEP 8 compliant Python using virtual environments and type hints',
      'Master comprehensions, generators, exceptions, JSON/CSV processing, and OOP design',
      'Build REST services and CLI automation utilities integrating external APIs',
      'Write reliable automated unit and integration tests using pytest',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Typed Python CLI Data Processor & File Automator',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Build a Python CLI tool using argparse, dataclasses, logging, and pathlib to clean and summarize structured CSV/JSON datasets.',
        instructions: '1. Organize project with pyproject.toml/requirements.txt and venv.\n2. Handle malformed files cleanly with structured exceptions.\n3. Output clean JSON summary report.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Clean type hints and modular functions', 'No hardcoded local absolute paths', 'Proper logging and error handling'],
      },
      {
        title: 'Task 2: FastAPI REST Service with Pydantic Validation',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Develop a modular FastAPI service with Pydantic models, structured CRUD endpoints, and interactive OpenAPI docs.',
        instructions: '1. Define request/response schemas with Pydantic.\n2. Implement filtering, pagination, and proper HTTPException codes.\n3. Add environment-based config loading.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Clean Pydantic model validation', 'Consistent HTTP error responses', 'Modular router/service layout'],
      },
      {
        title: 'Task 3: Full Pytest Suite & Automated Python Capstone',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver an end-to-end Python automation or API service with >=85% test coverage in pytest.',
        instructions: '1. Write pytest fixtures and parameterized test cases.\n2. Verify edge cases and failure recovery paths.\n3. Submit GitHub repository with clear setup commands.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Comprehensive passing pytest suite', 'Clean readable Pythonic implementation', 'Complete documentation'],
      },
    ],
    modules: [
      {
        title: 'Idiomatic Python, Typing & Object-Oriented Design',
        weekLabel: 'Weeks 1 – 5',
        description: 'Write readable, maintainable Python with virtual environments, dataclasses, and robust error handling.',
        outcomes: ['Isolate dependencies cleanly using venv', 'Apply type hints, context managers, and dataclasses'],
        lessons: [
          {
            title: 'Python Environment Hygiene, Data Structures & Context Managers',
            summary: 'Avoid dependency conflicts and write leak-free file and resource code in Python.',
            durationMinutes: 35,
            content: 'Always isolate projects inside python -m venv .venv and pin requirements. Use context managers (with open(...) as f:) so files close reliably even on exceptions. Pick dicts/sets for O(1) membership lookups instead of scanning lists.',
            resources: [
              { label: 'Official Python Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'Link' },
              { label: 'Real Python: Type Checking Guide', url: 'https://realpython.com/python-type-checking/', type: 'Document' },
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
            title: 'APIs with FastAPI, Pydantic Models & Pytest Automation',
            summary: 'Build fast, self-documenting Python APIs and verify behavior automatically with pytest.',
            durationMinutes: 40,
            content: 'Use FastAPI + Pydantic v2 for automatic JSON parsing and strict validation. Write pytest tests with fixtures and @pytest.mark.parametrize to validate both valid paths and invalid input rejections cleanly.',
            resources: [
              { label: 'FastAPI Official Documentation', url: 'https://fastapi.tiangolo.com/', type: 'Link' },
              { label: 'Pytest Documentation', url: 'https://docs.pytest.org/', type: 'Document' },
            ],
            quiz: {
              title: 'FastAPI & Pytest Quiz',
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
        ],
      },
    ],
  },

  {
    code: 'EDS-JV-101',
    title: 'Java Programming & Spring Boot Enterprise APIs',
    category: 'Java Programming',
    level: 'Intermediate',
    estimatedHours: 44,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Java Programming', 'Java', 'Spring Boot', 'Java Developer'],
    description:
      'Master modern Java (OOP, Collections, Streams, Concurrency), Maven/Gradle tooling, Spring Boot REST controllers, JPA/Hibernate persistence, and JUnit 5 testing.',
    objectives: [
      'Apply SOLID OOP principles, generics, Java Streams, and Optional cleanly',
      'Build Spring Boot REST services with layered Controller -> Service -> Repository design',
      'Persist relational data using Spring Data JPA, DTO mapping, and Bean Validation',
      'Test services thoroughly using JUnit 5 and Mockito',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: OOP Domain Library & Java Streams Processor',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Implement an immutable record/class hierarchy using Collections, Generics, Optional, and Stream pipelines.',
        instructions: '1. Model clean interfaces and domain exceptions.\n2. Process datasets with Stream filters/collectors.\n3. Add JUnit 5 unit tests.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Clean OOP encapsulation and SOLID design', 'Null-safe Optional handling', 'Passing JUnit 5 tests'],
      },
      {
        title: 'Task 2: Spring Boot CRUD API with Bean Validation & @ControllerAdvice',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Build a Spring Boot service exposing validated REST DTOs backed by Spring Data JPA.',
        instructions: '1. Never expose JPA @Entity classes directly in controller responses; map clean DTOs.\n2. Handle exceptions globally with @RestControllerAdvice.\n3. Document endpoints.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['DTO separation from persistence entities', 'Proper Jakarta Bean Validation', 'Clean HTTP error handler'],
      },
      {
        title: 'Task 3: Secured Spring Boot Capstone with JUnit & Integration Tests',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver a Spring Boot microservice featuring Spring Security/JWT auth, relational queries, and automated tests.',
        instructions: '1. Configure role-protected endpoints.\n2. Write Mockito unit tests + SpringBootTest integration checks.\n3. Submit GitHub repo with Maven/Gradle instructions.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Verified RBAC enforcement', 'Clean passing test suite', 'Production-ready layering'],
      },
    ],
    modules: [
      {
        title: 'Modern Java Core, Streams & SOLID Principles',
        weekLabel: 'Weeks 1 – 5',
        description: 'Strengthen OOP engineering, Collections framework mastery, exception design, and Streams.',
        outcomes: ['Write readable Stream pipelines', 'Design decoupled interfaces following SOLID'],
        lessons: [
          {
            title: 'Collections, Generics, Optional & Stream API',
            summary: 'Replace verbose nested loops and NullPointerExceptions with clean Optional and Stream pipelines.',
            durationMinutes: 40,
            content: 'Use List, Set, and Map interfaces for variable declarations (programming to the interface). Return Optional<T> from lookup methods that may legitimately find no record instead of returning null. Keep Streams readable and side-effect free.',
            resources: [
              { label: 'Dev.java Official Java Learning Portal', url: 'https://dev.java/learn/', type: 'Link' },
            ],
            quiz: {
              title: 'Modern Java Quiz',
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
          {
            title: 'Spring Boot Architecture, Dependency Injection & JPA DTOs',
            summary: 'Understand Constructor Injection, Spring Data JPA repositories, and @RestControllerAdvice error handling.',
            durationMinutes: 40,
            content: 'Prefer constructor injection over field @Autowired for testability and immutability. Separate JPA database entities from public API request/response DTOs so internal schema changes never break API consumers.',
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
                    'Allows dependencies to be final, enforces required wiring at compile/startup, and simplifies plain unit testing',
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
        ],
      },
    ],
  },

  {
    code: 'EDS-AI-101',
    title: 'Artificial Intelligence & Applied LLM Systems',
    category: 'Artificial Intelligence (AI)',
    level: 'Intermediate',
    estimatedHours: 44,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Artificial Intelligence (AI)', 'Artificial Intelligence', 'AI', 'Generative AI', 'GenAI'],
    description:
      'Learn foundational AI algorithms, search & reasoning, NLP/embeddings, prompt engineering, Retrieval-Augmented Generation (RAG), tool-calling agents, and AI evaluation.',
    objectives: [
      'Understand classical search/optimization concepts alongside modern transformer language models',
      'Implement structured outputs, system prompts, and safe tool-calling patterns',
      'Build Retrieval-Augmented Generation (RAG) pipelines using vector embeddings and chunking',
      'Evaluate hallucination rates, latency, safety guardrails, and token costs systematically',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Heuristic Search & Knowledge Problem Solver',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Implement A* / BFS / CSP problem-solving utilities in Python with clear state-space visualization and benchmarking.',
        instructions: '1. Compare uninformed BFS/DFS vs heuristic A* node expansions.\n2. Document time/memory trade-offs cleanly.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Optimal path correctness', 'Clear heuristic admissibility proof/explanation', 'Clean Python implementation'],
      },
      {
        title: 'Task 2: Document Q&A RAG Pipeline with Source Citations',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Build a retrieval pipeline chunking PDF/markdown docs, indexing vector embeddings, and returning grounded answers with citations.',
        instructions: '1. Implement clean chunking with overlap.\n2. Retrieve top-k context snippets and enforce citation grounding ("respond only from context").\n3. Handle unanswerable queries honestly.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Accurate chunk retrieval', 'Grounded responses avoiding fabricated facts', 'Clean API/CLI interface'],
      },
      {
        title: 'Task 3: Evaluated AI Assistant / Agent Capstone',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver an AI tool-calling workflow paired with an automated evaluation dataset measuring accuracy and safety.',
        instructions: '1. Build structured JSON output and validated tool execution.\n2. Create an evaluation test suite of >=20 edge-case prompts.\n3. Document prompt injection defenses and fallback handling.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Reliable schema adherence and tool validation', 'Measured evaluation metrics report', 'Safety and prompt-injection guards'],
      },
    ],
    modules: [
      {
        title: 'AI Foundations, Transformers & Prompt Engineering',
        weekLabel: 'Weeks 1 – 6',
        description: 'Bridge classical AI problem formulation with modern Large Language Model mechanics and structured outputs.',
        outcomes: ['Choose appropriate AI techniques cleanly', 'Design reliable prompts and JSON output schemas'],
        lessons: [
          {
            title: 'From Classical Search to Modern LLMs & Token Mechanics',
            summary: 'Understand embeddings, attention intuition, context windows, temperature, and deterministic structured outputs.',
            durationMinutes: 35,
            content: 'Language models predict next-token probability distributions conditioned on context. Lower temperature improves determinism for classification and JSON extraction tasks. Always validate model JSON outputs programmatically with Zod or Pydantic before trusting downstream actions.',
            resources: [
              { label: 'Anthropic Prompt Engineering Guide', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview', type: 'Link' },
            ],
            quiz: {
              title: 'LLM Foundations Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must structured JSON responses from an LLM still be validated with Zod or Pydantic?',
                  options: [
                    'Because LLMs are probabilistic and can occasionally emit missing keys or unexpected types unless validated',
                    'Because JSON files cannot hold strings',
                    'To double the token cost intentionally',
                    'To disable network timeouts',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Schema validation protects downstream code and databases from malformed AI outputs.',
                },
              ],
            },
          },
          {
            title: 'RAG Architecture, Vector Embeddings & Hallucination Guardrails',
            summary: 'Ground AI responses on real verified documents instead of parametric memory guesses.',
            durationMinutes: 40,
            content: 'Chunk documents cleanly preserving headings/paragraphs, generate vector embeddings, retrieve top-K chunks via cosine similarity/hybrid search, and instruct the model to cite sources and explicitly say "Not found in provided documents" when evidence is missing.',
            resources: [
              { label: 'Pinecone: What Is RAG?', url: 'https://www.pinecone.io/learn/retrieval-augmented-generation/', type: 'Link' },
            ],
            quiz: {
              title: 'RAG & Grounding Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the main benefit of Retrieval-Augmented Generation (RAG) over raw prompting?',
                  options: [
                    'Allows the model to reference up-to-date private/domain documents with verifiable citations without retraining weights',
                    'Eliminates the need for databases completely',
                    'Forces the model to hallucinate more creatively',
                    'Removes HTTP APIs',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'RAG grounds generation in retrieved authoritative snippets at inference time.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-ML-101',
    title: 'Machine Learning Engineering & Model Deployment',
    category: 'Machine Learning (ML)',
    level: 'Intermediate',
    estimatedHours: 46,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Machine Learning (ML)', 'Machine Learning', 'ML', 'MLOps'],
    description:
      'End-to-end Machine Learning training covering data preprocessing, feature engineering, supervised & unsupervised models in scikit-learn, hyperparameter tuning, cross-validation, and model serving.',
    objectives: [
      'Avoid data leakage using strict train/validation/test splits and scikit-learn Pipelines',
      'Train and tune regression, tree/ensemble, and clustering models cleanly',
      'Select appropriate evaluation metrics (PR-AUC, F1, RMSE, MAE) for imbalanced & noisy data',
      'Package and serve trained ML models behind FastAPI REST inference endpoints',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Exploratory Analysis & Leakage-Free Preprocessing Pipeline',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Build a clean scikit-learn ColumnTransformer pipeline handling missing values, scaling, and categorical encoding without data leakage.',
        instructions: '1. Split train/test BEFORE fitting imputers or scalers.\n2. Wrap transformations inside sklearn.pipeline.Pipeline.\n3. Summarize dataset anomalies clearly.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Zero train-test data leakage', 'Clean Pipeline reproducibility', 'Clear EDA insights'],
      },
      {
        title: 'Task 2: Model Benchmarking, Cross-Validation & Error Analysis',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Compare baseline linear models against Random Forest / Gradient Boosting using k-fold CV and appropriate business metrics.',
        instructions: '1. Establish a simple baseline first.\n2. Perform cross-validated tuning.\n3. Analyze confusion matrix / residual errors cleanly.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Honest CV comparison table', 'Appropriate metric choice for class balance', 'Actionable error analysis'],
      },
      {
        title: 'Task 3: Reproducible Model Inference API Capstone',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Serialize a complete preprocessing + model pipeline and serve live predictions through a validated FastAPI service.',
        instructions: '1. Export fitted pipeline cleanly with version metadata.\n2. Expose /predict with Pydantic schema validation and unit tests.\n3. Document model card, limitations, and latency.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Single unified pipeline artifact', 'Validated inference API passing tests', 'Clear model card documentation'],
      },
    ],
    modules: [
      {
        title: 'Feature Engineering, Leakage Prevention & Model Evaluation',
        weekLabel: 'Weeks 1 – 6',
        description: 'Master reproducible ML workflows, bias-variance tradeoff, and truthful validation metrics.',
        outcomes: ['Prevent train-test leakage via Pipelines', 'Evaluate imbalanced classifiers accurately'],
        lessons: [
          {
            title: 'Preventing Data Leakage with Scikit-Learn Pipelines',
            summary: 'Never fit scalers or target encoders on the full dataset before splitting train and test sets.',
            durationMinutes: 35,
            content: 'If you compute mean/std across all rows before train_test_split, test distribution info leaks into training and inflates accuracy artificially. Wrap SimpleImputer, StandardScaler, OneHotEncoder, and estimators inside sklearn Pipeline + ColumnTransformer so CV folds remain strictly isolated.',
            resources: [
              { label: 'Scikit-Learn Common Pitfalls & Best Practices', url: 'https://scikit-learn.org/stable/common_pitfalls.html', type: 'Link' },
            ],
            quiz: {
              title: 'ML Leakage & Validation Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'On a fraud-detection dataset where 99% of transactions are legitimate and 1% are fraud, why is raw accuracy misleading?',
                  options: [
                    'A dummy model predicting "Not Fraud" for every row gets 99% accuracy while catching zero fraud cases',
                    'Accuracy cannot be calculated on binary targets',
                    'Precision and Recall require deep neural networks only',
                    'F1 score is always 100%',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Imbalanced problems require Precision, Recall, F1, or PR-AUC rather than raw accuracy alone.',
                },
                {
                  question: 'When should StandardScaler().fit() be called?',
                  options: [
                    'On the entire dataset before splitting train and test',
                    'Strictly on the training fold only, then .transform() applied to validation/test sets',
                    'Only on the test set',
                    'Never on numeric columns',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Fitting scalers on test data introduces data leakage and invalidates evaluation scores.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-DS-101',
    title: 'Data Science & Business Analytics Track',
    category: 'Data Science & Analytics',
    level: 'Beginner',
    estimatedHours: 40,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Data Science & Analytics', 'Data Science', 'Data Analytics', 'Business Analytics'],
    description:
      'Turn raw business datasets into clear decisions using SQL analytics, Python Pandas/NumPy, probability & A/B hypothesis testing, and executive storytelling dashboards.',
    objectives: [
      'Clean messy datasets and handle outliers, dates, and missing categories systematically',
      'Perform SQL cohort, funnel, and retention analyses accurately',
      'Apply descriptive statistics, confidence intervals, and A/B hypothesis tests responsibly',
      'Design clear, distortion-free KPI charts and insight reports for stakeholders',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Dataset Audit, Cleaning & Exploratory Insights Report',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Clean a multi-table business dataset in Python Pandas and surface 5 quantified analytical findings.',
        instructions: '1. Document missingness, duplicates, and data type fixes.\n2. Compute segmented KPIs cleanly without cherry-picking.\n3. Export clean analysis notebook & summary.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Thorough data hygiene checks', 'Accurate group-by & cohort metrics', 'Clear visual storytelling'],
      },
      {
        title: 'Task 2: SQL Funnel & Cohort Retention Analysis + A/B Evaluation',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Analyze user conversion funnels in SQL and evaluate an A/B experiment using p-values, power, and practical lift.',
        instructions: '1. Write readable SQL CTEs computing drop-off rates.\n2. Check statistical significance AND practical business impact.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Bug-free SQL aggregations', 'Correct statistical test selection', 'Honest caveat reporting'],
      },
      {
        title: 'Task 3: Executive Analytics Capstone & KPI Dashboard',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver an interactive analytics dashboard or reproducible narrative report solving a concrete operational problem.',
        instructions: '1. Present clear KPI definitions, methodology, charts, and concrete recommendations.\n2. Submit GitHub repository with reproducible scripts and visual exports.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Decision-oriented KPI clarity', 'Zero misleading chart axes', 'Reproducible analytical code'],
      },
    ],
    modules: [
      {
        title: 'Statistical Reasoning, EDA & A/B Testing',
        weekLabel: 'Weeks 1 – 6',
        description: 'Master data cleaning, cohort metrics, distributions, and rigorous experimentation.',
        outcomes: ['Separate correlation from causation', 'Run sound A/B hypothesis tests'],
        lessons: [
          {
            title: 'Descriptive Statistics, Skewed Distributions & A/B Testing Pitfalls',
            summary: 'Know when median beats mean, how sample sizes drive statistical power, and why peeking ruins A/B tests.',
            durationMinutes: 35,
            content: 'In skewed income/latency metrics, report median and p95 alongside mean. Define experiment sample size and success metrics BEFORE launching an A/B test to avoid p-hacking or early-stopping bias.',
            resources: [
              { label: 'Khan Academy: Statistics & Probability', url: 'https://www.khanacademy.org/math/statistics-probability', type: 'Link' },
            ],
            quiz: {
              title: 'Data Analytics Reasoning Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'When analyzing response times where 95% of requests take 80ms and 5% spike to 4,000ms, which metric best represents a typical user experience?',
                  options: [
                    'Median (p50) alongside p95 tail latency',
                    'Maximum value only',
                    'Sum of all timestamps',
                    'Variance without units',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Mean alone gets pulled upward by extreme outliers; median + tail percentiles tell the full story.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-AZ-101',
    title: 'Cloud Computing on Microsoft Azure',
    category: 'Cloud Computing (Microsoft Azure)',
    level: 'Intermediate',
    estimatedHours: 42,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Cloud Computing (Microsoft Azure)', 'Microsoft Azure', 'Azure', 'Cloud Computing'],
    description:
      'Build real cloud solutions on Microsoft Azure covering Resource Groups, Entra ID (RBAC), Virtual Networks, App Service, Azure Functions, Azure Storage/Cosmos DB, and Azure Monitor.',
    objectives: [
      'Organize subscriptions, Resource Groups, Tags, and Azure RBAC roles cleanly',
      'Architect segmented Azure Virtual Networks (VNets), Subnets, NSGs, and Private Endpoints',
      'Deploy scalable web workloads on Azure App Service, Azure Functions, and Container Apps',
      'Manage Key Vault secrets, Blob lifecycle rules, Azure Monitor alerts, and cost budgets',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Azure Resource Governance, RBAC & VNet Topology Plan',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Design an Azure Landing Zone plan using Resource Groups, naming/tagging standards, RBAC roles, and VNet NSG rules.',
        instructions: '1. Define dev/prod Resource Group boundaries and mandatory cost tags.\n2. Map VNet subnet CIDR ranges and NSG port rules.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Clear RBAC least-privilege separation', 'Non-overlapping VNet CIDR allocation', 'Consistent resource naming & tagging'],
      },
      {
        title: 'Task 2: Bicep / Azure CLI Web App + Key Vault Integration',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Author an Azure Bicep template deploying an App Service + Storage Account using Managed Identity + Key Vault.',
        instructions: '1. Enable System-Assigned Managed Identity on App Service.\n2. Grant Key Vault Secrets User role instead of embedding connection strings.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Clean Bicep parameters and outputs', 'Zero hardcoded secrets using Managed Identity', 'Valid az bicep build verification'],
      },
      {
        title: 'Task 3: Production Azure Deployment & Cost/Alert Capstone',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver an automated Azure deployment workflow (GitHub Actions OIDC -> Azure) with Application Insights telemetry and budget alerts.',
        instructions: '1. Configure OIDC Federated Identity credentials cleanly.\n2. Document health probes, autoscale rules, and budget alert thresholds.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Passwordless OIDC deployment flow', 'Configured telemetry & error alerts', 'Clear operational runbook'],
      },
    ],
    modules: [
      {
        title: 'Azure Core Services, Identity & Networking',
        weekLabel: 'Weeks 1 – 6',
        description: 'Understand Azure Resource Manager (ARM), Entra ID RBAC, Managed Identities, VNets, and App Service.',
        outcomes: ['Organize ARM hierarchy cleanly', 'Use Managed Identities to eliminate static secrets'],
        lessons: [
          {
            title: 'Azure Resource Manager, Entra ID RBAC & Managed Identities',
            summary: 'Eliminate stored connection strings between Azure apps and databases/vaults using Managed Identities.',
            durationMinutes: 35,
            content: 'Every Azure resource belongs inside a Subscription -> Resource Group. Assign RBAC permissions at the narrowest required scope (Resource Group or individual resource rather than Subscription Owner). Enable Managed Identity so App Service authenticates directly with Azure Key Vault via Microsoft Entra ID tokens without static passwords.',
            resources: [
              { label: 'Microsoft Learn: Azure Fundamentals', url: 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/', type: 'Link' },
              { label: 'Azure Managed Identities Overview', url: 'https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview', type: 'Document' },
            ],
            quiz: {
              title: 'Microsoft Azure Fundamentals Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What problem does an Azure Managed Identity solve for an App Service accessing Azure Key Vault?',
                  options: [
                    'It eliminates storing client secrets or passwords in app settings by issuing automatic Entra ID tokens',
                    'It disables HTTPS encryption',
                    'It converts SQL databases into Excel sheets',
                    'It bypasses all RBAC permissions',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Managed Identities provide passwordless Azure AD/Entra authentication across Azure services.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-DO-101',
    title: 'DevOps & CI/CD Automation Track',
    category: 'DevOps & CI/CD',
    level: 'Intermediate',
    estimatedHours: 42,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['DevOps & CI/CD', 'DevOps', 'CI/CD', 'Site Reliability Engineering'],
    description:
      'Automate software delivery pipelines with Git branching workflows, GitHub Actions CI/CD, Docker containers, reverse proxies (Nginx), Infrastructure as Code, and monitoring.',
    objectives: [
      'Implement trunk-based / PR workflows, semantic versioning, and automated release gates',
      'Author multi-stage CI/CD pipelines for lint, test, security scan, container build, and deploy',
      'Configure Nginx reverse proxies, TLS, environment separation, and zero-downtime rollbacks',
      'Instrument structured logging, uptime checks, and incident post-mortems',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Multi-Job GitHub Actions CI Quality Gate',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Create a CI workflow running dependency caching, TypeScript/lint checks, automated tests, and dependency vulnerability audits on every PR.',
        instructions: '1. Configure matrix or parallel jobs cleanly.\n2. Fail fast on lint or test regressions.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Cached dependency installs', 'Mandatory lint & test gates', 'Clean workflow YAML'],
      },
      {
        title: 'Task 2: Dockerized App + Nginx Reverse Proxy Stack',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Configure Nginx to terminate TLS / route /api traffic cleanly to containerized backend services with healthchecks.',
        instructions: '1. Forward X-Forwarded-For / Host headers accurately.\n2. Configure container healthchecks and restart policies.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Accurate proxy path routing', 'Zero exposed internal DB ports', 'Working health probes'],
      },
      {
        title: 'Task 3: Full Automated CD Pipeline & Rollback Capstone',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver an automated Continuous Deployment pipeline with staging smoke tests, production promotion, and documented rollback workflow.',
        instructions: '1. Tag immutable build artifacts by commit SHA.\n2. Automate post-deploy /api/health smoke check verification.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Immutable SHA-tagged releases', 'Automated health smoke check', 'Tested rollback procedure'],
      },
    ],
    modules: [
      {
        title: 'CI/CD Pipelines, Containers & Release Engineering',
        weekLabel: 'Weeks 1 – 6',
        description: 'Master GitHub Actions workflows, artifact immutability, blue-green/rolling deployments, and observability.',
        outcomes: ['Design fast reliable CI/CD gates', 'Execute safe zero-downtime releases and rollbacks'],
        lessons: [
          {
            title: 'Immutable Artifacts, Environment Parity & Zero-Downtime Rollbacks',
            summary: 'Build once, deploy across staging and production safely without rebuilding mutable code.',
            durationMinutes: 35,
            content: 'Never rebuild different binaries for staging vs production. Tag a single immutable container/build artifact by Git SHA, promote it from staging after automated smoke checks pass, and retain previous versions for instant rollback.',
            resources: [
              { label: 'GitHub Actions Best Practices', url: 'https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions', type: 'Link' },
            ],
            quiz: {
              title: 'DevOps Release Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should teams promote the same SHA-tagged build artifact from staging to production rather than rebuilding from scratch?',
                  options: [
                    'Ensures the exact code and dependency versions tested in staging are what runs in production',
                    'Doubles deployment latency intentionally',
                    'Removes environment variables',
                    'Disables Git commit history',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Immutable build-once artifacts eliminate dependency drift between staging validation and production.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-DB-101',
    title: 'Database Management, SQL & NoSQL Architecture',
    category: 'Database Management',
    level: 'Intermediate',
    estimatedHours: 38,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Database Management', 'Database', 'Databases', 'DBA', 'SQL', 'MongoDB'],
    description:
      'Master relational normalization (PostgreSQL/MySQL) and document modeling (MongoDB), indexing B-trees, ACID transactions, query optimization, backups, and security.',
    objectives: [
      'Normalize relational schemas through 3NF and design efficient document schemas in MongoDB',
      'Interpret EXPLAIN query plans and build selective single & compound indexes',
      'Implement safe ACID transactions, migrations, backups, and point-in-time recovery plans',
      'Secure databases with dedicated least-privilege users, TLS encryption, and firewall rules',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Normalized Relational Schema & Migration Scripts',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Design an inventory/LMS SQL schema in 3NF with foreign keys, check constraints, and reversible migrations.',
        instructions: '1. Enforce NOT NULL, UNIQUE, and ON DELETE rules thoughtfully.\n2. Provide clean seed and rollback SQL scripts.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Zero transitive redundancies', 'Strict referential constraints', 'Clean migration scripts'],
      },
      {
        title: 'Task 2: Query Tuning & Compound Indexing Benchmark',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Profile slow SQL/MongoDB queries using EXPLAIN, design ESR/selective compound indexes, and measure before/after latency.',
        instructions: '1. Seed >=50,000 realistic synthetic rows locally.\n2. Document scan count and execution milliseconds before vs after indexing.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Verified reduction from COLLSCAN/Seq Scan to IXSCAN', 'Correct ESR key ordering', 'Quantified benchmark proof'],
      },
      {
        title: 'Task 3: High-Availability Backup, Security & Database Capstone',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver a documented backup/restore runbook, RBAC database roles, TLS connection verification, and transactional app workflow.',
        instructions: '1. Test backup dump & restore into a fresh test DB.\n2. Enforce dedicated app user permissions (never root/admin in app URI).',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Tested restore drill', 'Scoped least-privilege DB credentials', 'Clean transaction isolation handling'],
      },
    ],
    modules: [
      {
        title: 'Relational Design, Indexing & Database Reliability',
        weekLabel: 'Weeks 1 – 6',
        description: 'Understand ACID guarantees, B-Tree index mechanics, MongoDB ESR rule, and operational security.',
        outcomes: ['Choose optimal SQL/NoSQL models cleanly', 'Verify index usage via EXPLAIN'],
        lessons: [
          {
            title: 'B-Tree Indexes, Compound Key Order & Query Execution Plans',
            summary: 'Understand why index column order determines whether queries scan 10 rows or 10 million rows.',
            durationMinutes: 35,
            content: 'In SQL and MongoDB, compound indexes work left-to-right. Follow the ESR rule in MongoDB (Equality fields first, Sort fields next, Range fields last). Avoid indexing low-cardinality boolean columns alone and drop unused indexes that slow down writes.',
            resources: [
              { label: 'Use The Index, Luke! SQL Tuning Guide', url: 'https://use-the-index-luke.com/', type: 'Link' },
              { label: 'MongoDB ESR Rule Documentation', url: 'https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-rule/', type: 'Document' },
            ],
            quiz: {
              title: 'Database Indexing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why does adding too many indexes degrade write-heavy application performance?',
                  options: [
                    'Every INSERT, UPDATE, or DELETE on indexed fields must also update each affected B-Tree index structure',
                    'Indexes delete primary keys',
                    'Databases forbid more than 1 index',
                    'Indexes disable backups',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Indexes accelerate reads at the cost of extra disk space and write maintenance overhead.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-QA-101',
    title: 'Software Testing, QA & Test Automation Track',
    category: 'Software Testing & Automation',
    level: 'Beginner',
    estimatedHours: 38,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Software Testing & Automation', 'Software Testing', 'QA', 'Automation Testing'],
    description:
      'Master QA engineering from test planning, boundary-value analysis, and API contract testing to Playwright/Cypress E2E browser automation and CI test integration.',
    objectives: [
      'Author structured test plans, bug reports, equivalence partitions, and boundary test cases',
      'Automate API functional and authorization regression suites',
      'Build reliable, non-flaky end-to-end UI automation suites with Playwright using Page Object Model',
      'Integrate automated smoke and regression test runs into CI pipelines',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Test Strategy, Bug Matrix & Boundary Case Suite',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Produce a structured QA test plan covering happy paths, negative validations, and role permissions with reproducible defect reports.',
        instructions: '1. Apply Equivalence Partitioning & Boundary Value Analysis.\n2. Document exact reproduction steps, expected vs actual, and severity.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Comprehensive negative and edge cases', 'Clear reproducible defect reports', 'Traceable coverage checklist'],
      },
      {
        title: 'Task 2: Automated API Regression & Auth Boundary Suite',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Write automated API tests verifying HTTP status codes, schema payloads, 401/403 security guards, and edge inputs.',
        instructions: '1. Cover login, invalid passwords, unauthorized student access, and CRUD persistence.\n2. Assert exact status codes and response fields.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Zero brittle assertions', 'Clear negative security tests', 'Deterministic test isolation'],
      },
      {
        title: 'Task 3: Playwright E2E Automation Capstone (POM + CI)',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Build an automated browser test suite using Playwright Page Objects running across desktop & mobile viewports in CI.',
        instructions: '1. Use resilient role/label locators (getByRole, getByLabel) instead of fragile CSS classes.\n2. Eliminate arbitrary sleep() calls.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Zero arbitrary sleep timers', 'Clean Page Object abstraction', 'Passing CI HTML/trace report'],
      },
    ],
    modules: [
      {
        title: 'QA Methodology, API Testing & Playwright Automation',
        weekLabel: 'Weeks 1 – 6',
        description: 'Combine manual exploratory rigor with reliable modern browser and API automation.',
        outcomes: ['Eliminate flaky UI selectors', 'Verify full user flows automatically'],
        lessons: [
          {
            title: 'Writing Non-Flaky E2E Tests with Role Locators & Auto-Waiting',
            summary: 'Replace brittle XPath/sleep hacks with semantic locators and deterministic state assertions.',
            durationMinutes: 35,
            content: 'Tests become flaky when using sleep(3000) or deep nth-child CSS selectors. Use Playwright user-facing locators (getByRole, getByLabel, getByText) paired with web-first assertions (await expect(locator).toBeVisible()) that auto-retry cleanly.',
            resources: [
              { label: 'Playwright Best Practices', url: 'https://playwright.dev/docs/best-practices', type: 'Link' },
            ],
            quiz: {
              title: 'Test Automation Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why are user-facing locators (getByRole, getByLabel) preferred over deep CSS chains like div > div:nth-child(3) > span?',
                  options: [
                    'They reflect accessible UI semantics and do not break every time a layout wrapper class changes',
                    'They disable browser rendering',
                    'They only work on broken HTML',
                    'They remove assertions from tests',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Semantic locators also double-check accessibility while surviving cosmetic UI refactors.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-UX-101',
    title: 'UI/UX Product Design & Design Systems Track',
    category: 'UI/UX Design',
    level: 'Beginner',
    estimatedHours: 38,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['UI/UX Design', 'UI/UX', 'Product Design', 'Figma'],
    description:
      'Design intuitive, high-conversion digital products covering user research, user flows, wireframing, Figma auto-layout design systems, WCAG contrast accessibility, and developer handoff.',
    objectives: [
      'Conduct structured user interviews, task flows, and information architecture mapping',
      'Create low-fidelity wireframes and interactive clickable prototypes in Figma',
      'Build scalable Design Systems with color tokens, typography scale, spacing grids, and Figma Components/Variants',
      'Ensure WCAG AA contrast compliance, responsive breakpoints, and crisp developer handoff specs',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: User Research Brief, Personas & Low-Fi Wireframes',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Map user journeys, friction points, and clean low-fidelity wireframes for a SaaS onboarding & dashboard flow.',
        instructions: '1. Define primary user jobs-to-be-done.\n2. Sketch clear information hierarchy before applying colors/decorations.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Clear navigation hierarchy', 'Elimination of redundant steps', 'Desktop + mobile wireframes'],
      },
      {
        title: 'Task 2: Scalable Figma Component Library & Design Tokens',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Build an Auto-Layout Figma design system featuring typography scale, semantic color variables, buttons, inputs, and states.',
        instructions: '1. Include Default, Hover, Focus, Disabled, and Error component variants.\n2. Verify WCAG AA >=4.5:1 text contrast ratios.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Consistent Auto-Layout responsiveness', 'Documented color & spacing tokens', 'Verified contrast accessibility'],
      },
      {
        title: 'Task 3: High-Fidelity Interactive Prototype & Handoff Capstone',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Deliver an end-to-end clickable Figma prototype validated with >=3 usability test notes and clean developer specs.',
        instructions: '1. Prototype realistic empty, loading, error, and success screens.\n2. Summarize usability findings and design iterations.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Polished visual hierarchy & spacing', 'Real edge-case states designed', 'Clear developer handoff annotations'],
      },
    ],
    modules: [
      {
        title: 'UX Architecture, Visual Hierarchy & Figma Systems',
        weekLabel: 'Weeks 1 – 6',
        description: 'Design usable interfaces grounded in cognitive load reduction, visual contrast, and consistent spacing.',
        outcomes: ['Apply 8pt spacing grid & typographic hierarchy', 'Design accessible multi-state UI components'],
        lessons: [
          {
            title: 'Visual Hierarchy, Typography Scale, Spacing & WCAG Contrast',
            summary: 'Make screens effortless to scan in under 3 seconds without clutter or unreadable text.',
            durationMinutes: 35,
            content: 'Use an 8px spacing scale (4, 8, 12, 16, 24, 32, 48px) for rhythmic visual alignment. Limit each screen to one primary CTA, keep body text >=14px with comfortable line-height (1.5), and check >=4.5:1 foreground/background contrast for all interactive labels.',
            resources: [
              { label: 'Figma Learn: Auto Layout & Components', url: 'https://help.figma.com/hc/en-us/categories/360002051613', type: 'Link' },
              { label: 'WebAIM Contrast Checker', url: 'https://webaim.org/resources/contrastchecker/', type: 'Document' },
            ],
            quiz: {
              title: 'UI/UX Foundations Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What minimum color contrast ratio does WCAG AA require for normal-sized body text?',
                  options: ['1.5 : 1', '2.0 : 1', '4.5 : 1', '1.0 : 1'],
                  correctOptionIndex: 2,
                  explanation: 'WCAG AA specifies at least 4.5:1 contrast for normal text and 3:1 for large text/UI icons.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-CS-101',
    title: 'Cybersecurity, Application Security & Defense Track',
    category: 'Cybersecurity',
    level: 'Intermediate',
    estimatedHours: 42,
    durationWeeks: 12,
    internshipPeriodLabel: '12 Weeks',
    targetDomains: ['Cybersecurity', 'Cyber Security', 'Security', 'InfoSec', 'AppSec'],
    description:
      'Learn defensive & offensive security fundamentals covering CIA triad, OWASP Top 10 web vulnerabilities, secure auth/session architecture, network hardening, and incident triage.',
    objectives: [
      'Identify and remediate OWASP Top 10 flaws (Broken Access Control, Injection, XSS, CSRF, SSRF)',
      'Harden authentication, password hashing, TLS transport, and Content-Security-Policy headers',
      'Inspect Linux/network logs, suspicious HTTP requests, and firewall configurations',
      'Conduct structured security code reviews and write clear remediation advisories',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: OWASP Top 10 Vulnerability Audit & Threat Model',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description: 'Perform a defensive threat model and code audit identifying IDOR, missing rate-limits, and input sanitization gaps.',
        instructions: '1. Map trust boundaries using STRIDE.\n2. Document exact vulnerable pattern, exploit impact, and secure code fix.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: ['Accurate identification of access-control gaps', 'Practical non-breaking code remediation advice', 'Clear severity prioritization'],
      },
      {
        title: 'Task 2: Hardening Headers, CSP & Secure Session Implementation',
        weekLabel: 'Weeks 5 – 8 Milestone',
        description: 'Implement strict Helmet/CSP headers, secure HTTP-only cookie options, bcrypt hashing, and secret-hygiene checks.',
        instructions: '1. Configure safe CSP directives without unsafe-inline scripts where possible.\n2. Verify CORS origin restrictions.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: ['Strict security headers verified via curl -I', 'Safe CORS configuration (no wildcard * with credentials)', 'Zero committed secrets'],
      },
      {
        title: 'Task 3: Incident Triage Playbook & Security Review Capstone',
        weekLabel: 'Weeks 9 – 12 Capstone',
        description: 'Analyze simulated audit/access logs to reconstruct a credential-stuffing or unauthorized-access incident and author a containment runbook.',
        instructions: '1. Trace attacker IPs, endpoints targeted, and timeline from logs.\n2. Recommend short-term containment + long-term architectural fixes.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: ['Accurate log correlation timeline', 'Thorough containment & rotation steps', 'Actionable preventive controls'],
      },
    ],
    modules: [
      {
        title: 'Application Security, OWASP Top 10 & Defensive Controls',
        weekLabel: 'Weeks 1 – 6',
        description: 'Understand real-world web vulnerabilities and how secure engineering prevents them by design.',
        outcomes: ['Spot Broken Access Control (IDOR) immediately', 'Prevent XSS, CSRF, and injection systematically'],
        lessons: [
          {
            title: 'Broken Access Control (IDOR), XSS & Injection Defenses',
            summary: 'Why access control ranks #1 in OWASP Top 10 and how parameterized queries + ownership checks prevent breaches.',
            durationMinutes: 40,
            content: 'Broken Access Control happens whenever an API trusts a client-supplied userId/documentId without verifying req.user owns that record or holds ADMIN role. Always enforce ownership server-side, parameterize database queries instead of string concatenation, and escape/sanitize dynamic HTML to prevent XSS.',
            resources: [
              { label: 'OWASP Top 10 Web Application Security Risks', url: 'https://owasp.org/www-project-top-ten/', type: 'Link' },
              { label: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', type: 'Document' },
            ],
            quiz: {
              title: 'OWASP & AppSec Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What vulnerability occurs when Student A changes "/api/documents/101" to "/api/documents/102" and downloads Student B’s private Offer Letter?',
                  options: [
                    'Broken Object Level Authorization / IDOR',
                    'CSS Grid Overflow',
                    'Buffer Underflow',
                    'DNS Spoofing',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Insecure Direct Object Reference (BOLA/IDOR) happens when endpoints fail to verify record ownership against the authenticated user.',
                },
                {
                  question: 'What is the most reliable defense against SQL / NoSQL Injection?',
                  options: [
                    'Only hiding input boxes with CSS',
                    'Using parameterized/bound queries and strict Zod/type validation so user input is never interpreted as query operators',
                    'Converting passwords to uppercase',
                    'Disabling HTTPS',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Parameterized queries and strict input typing separate untrusted data from executable query commands.',
                },
              ],
            },
          },
        ],
      },
    ],
  },
];
