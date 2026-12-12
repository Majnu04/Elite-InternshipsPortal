import type { DocumentCategory } from '../models/Document';

export interface LearningMaterialSection {
  heading: string;
  body?: string;
  bullets?: string[];
}

export interface LearningMaterialSeed {
  referenceId: string;
  title: string;
  category: DocumentCategory;
  description: string;
  fileName: string;
  estimatedMinutes: number;
  intro: string;
  sections: LearningMaterialSection[];
  takeaways: string[];
}

/**
 * Starter learning library for Elite CareerHub.
 *
 * These documents are generated as branded PDFs and stored in GridFS by
 * `seedLearningMaterials.ts`. They are written for interns who are working on
 * real production-style projects and are intentionally practical.
 */
export const LEARNING_MATERIALS: LearningMaterialSeed[] = [
  {
    referenceId: 'EDS/LM/01',
    title: 'Internship Success Handbook',
    category: 'Internship Guidelines',
    description:
      'Expectations, weekly rhythm, communication standards, conduct, and completion requirements for a successful internship.',
    fileName: 'elite-internship-success-handbook.pdf',
    estimatedMinutes: 12,
    intro:
      'Welcome to Elite CareerHub, the internship portal by Elite Digital Solutions. This handbook explains how the internship programme works, what your mentor expects from you each week, and how to finish with a strong project, a credible portfolio, and a verified completion certificate. Read it once fully, then use the checklists whenever you are unsure what to do next.',
    sections: [
      {
        heading: 'Before you start',
        body:
          'Complete these setup steps in your first two days so that project work is not delayed by access issues.',
        bullets: [
          'Sign in to the portal and confirm that your internship profile, technology domain, and dates are correct.',
          'Accept your offer letter and download a copy for your records.',
          'Install the tools required by your learning track: Git, Node.js 20+, a code editor, and a modern browser.',
          'Create or verify your GitHub account and add a professional profile photo and short bio.',
          'Open your assigned course, read the first module, and note any questions for your mentor.',
          'Send your mentor a short introduction: your background, your goal for the internship, and your availability.',
        ],
      },
      {
        heading: 'Your weekly operating rhythm',
        body:
          'A predictable rhythm keeps progress visible and prevents last-minute surprises. Treat each week as a small delivery cycle.',
        bullets: [
          'Monday: review the week’s lessons and tasks. Write down the one or two outcomes you will finish by Friday.',
          'Tuesday to Thursday: build, test, and commit small changes. Do not wait for a perfect final version before asking for feedback.',
          'Friday: update your task status, write a short progress note, and prepare questions for your mentor.',
          'Every second week: record a two-minute demo or screenshot walkthrough of what you built and what you learned.',
          'Keep a running log of blockers, decisions, and links. This becomes evidence for your final report.',
        ],
      },
      {
        heading: 'Professional communication',
        body:
          'Clear, early communication is more valuable than silent perfection. Your mentor should never have to guess where your work stands.',
        bullets: [
          'Acknowledge messages within one working day, even if your full answer will take longer.',
          'Use a status update format: what I completed, what I am working on next, what is blocking me.',
          'Ask one clear question at a time and include the exact error message, what you tried, and a relevant screenshot or link.',
          'Do not share passwords, API keys, database connection strings, or personal data in chat, screenshots, or public repositories.',
          'If you will miss a deadline or meeting, tell your mentor before the deadline, not afterwards.',
        ],
      },
      {
        heading: 'Meetings, attendance, and availability',
        bullets: [
          'Join calls five minutes early with a working microphone and a stable connection.',
          'Keep your camera on when the meeting is a one-to-one review or a formal check-in, unless your mentor agrees otherwise.',
          'Come prepared with your progress log and specific questions. Do not use the meeting to read your status for the first time.',
          'Attendance is recorded in the portal. Repeated unexplained absences may affect completion approval.',
          'Protect focus time: batch non-urgent questions and avoid disappearing for several days without an update.',
        ],
      },
      {
        heading: 'Code of conduct and data protection',
        body:
          'You may work with internal documents, user records, and production-like data. Professional behaviour and data care are part of the assessment.',
        bullets: [
          'Use only the data provided for the task. Never copy real personal data into a public repository, demo video, or third-party tool.',
          'Write original code and cite tutorials, libraries, and generated snippets that you adapt.',
          'Be respectful in reviews. Critique the code and the approach, not the person.',
          'Report accidental data exposure, a leaked secret, or a broken deployment immediately to your mentor.',
          'Follow the company’s information-security instructions even when a shortcut would be faster.',
        ],
      },
      {
        heading: 'How your work is evaluated',
        body:
          'Evaluation is based on evidence, not on how busy you looked. Each task is reviewed against the rubric shared with the assignment.',
        bullets: [
          'Correctness: does the solution meet the stated requirements and handle realistic edge cases?',
          'Code quality: readable structure, meaningful names, small functions, and consistent formatting.',
          'Security: validated input, protected routes, safe secrets handling, and no obvious data leaks.',
          'Communication: a clear README, useful commit history, screenshots, and a concise demo.',
          'Reliability: tests or manual evidence showing that the main workflow actually works.',
          'Professional growth: acting on feedback and improving between submissions.',
        ],
      },
      {
        heading: 'When you are blocked',
        body:
          'Spend a focused block trying to solve the problem, then escalate with context. Being blocked is normal; staying blocked silently is not.',
        bullets: [
          'Reproduce the problem reliably and write down the exact steps.',
          'Read the full error message and identify the first line that mentions your code.',
          'Try one small experiment and record the result.',
          'Search the official documentation before relying on random forum answers.',
          'Send your mentor: the goal, the error, what you tried, and your best guess at the cause.',
        ],
      },
      {
        heading: 'Completion and certification',
        bullets: [
          'Finish the assigned course modules and pass the required quizzes.',
          'Submit every assigned task before the deadline and respond to evaluation feedback.',
          'Keep your final project repository and live deployment available until completion approval is granted.',
          'Complete the required attendance and progress thresholds shown in the portal.',
          'Request completion approval only when all evidence is uploaded and your mentor has confirmed readiness.',
        ],
      },
    ],
    takeaways: [
      'A weekly plan with a small, finishable outcome is better than a long list of unfinished work.',
      'Communicate blockers early with the exact error, what you tried, and what you need.',
      'Protect credentials and personal data at every step.',
      'Treat your repository, README, and demo as part of the deliverable.',
      'Completion depends on published evidence, not on verbal assurance.',
    ],
  },
  {
    referenceId: 'EDS/LM/02',
    title: 'Git and GitHub Workflow Guide',
    category: 'Learning Notes',
    description:
      'A practical branching, commit, pull-request, and code-review workflow for internship projects.',
    fileName: 'elite-git-github-workflow-guide.pdf',
    estimatedMinutes: 10,
    intro:
      'Git is how professional teams collaborate without overwriting each other’s work. This guide gives you a simple workflow you can use for every internship task. The goal is a clean, reviewable history that proves how you think and how your project evolved.',
    sections: [
      {
        heading: 'One-time setup',
        bullets: [
          'Set your identity so commits are attributed correctly: git config --global user.name and user.email.',
          'Create an SSH key or use a personal access token for GitHub authentication. Never paste a token into source code.',
          'Install a Git-aware editor extension so you can review changes before committing.',
          'Add a .gitignore before your first commit. At minimum ignore node_modules, .env, dist, and local log files.',
        ],
      },
      {
        heading: 'Repository structure',
        body:
          'A reviewer should understand your project within a minute. Keep the root clean and document the important folders.',
        bullets: [
          'At the root: README.md, .gitignore, package.json, and the main source folder.',
          'Group source code by feature or layer, not by file type. Avoid a giant “misc” folder.',
          'Keep generated output, uploaded test files, and secrets out of version control.',
          'Do not commit commented-out experiments unless they are deliberately documented.',
          'Add a LICENSE only if the project is public and the licence is appropriate.',
        ],
      },
      {
        heading: 'Branch naming',
        body:
          'Create a new branch for each task. This keeps your main branch stable and makes review easier.',
        bullets: [
          'feature/short-description for new functionality.',
          'fix/short-description for a bug fix.',
          'docs/short-description for documentation-only changes.',
          'refactor/short-description for internal restructuring with no behaviour change.',
          'Use lowercase words separated by hyphens. Keep names under 40 characters where possible.',
        ],
      },
      {
        heading: 'Writing commits that tell a story',
        body:
          'A commit should represent one logical change. The subject line should explain the result, not the mechanical action.',
        bullets: [
          'Good: “Validate internship form before submission.” Weak: “changes” or “final final”.',
          'Use the imperative mood: add, fix, remove, rename, document.',
          'Keep the subject under about 72 characters and add a body when the reason is not obvious.',
          'Commit after every working increment. Avoid a single 3,000-line commit at the end of the week.',
          'Never commit secrets, database dumps, or personal data. If you do, rotate the secret immediately and inform your mentor.',
        ],
      },
      {
        heading: 'Opening a pull request',
        body:
          'A pull request is a request for review, not just a merge button. Give the reviewer enough context to evaluate the change quickly.',
        bullets: [
          'Explain what changed and why.',
          'Link the related task or issue.',
          'Include screenshots or a short recording for UI changes.',
          'List the exact commands you ran to test the change and the result.',
          'Call out risks, migrations, or anything the reviewer should inspect closely.',
          'Keep pull requests small. Under 400 changed lines is usually reviewable.',
        ],
      },
      {
        heading: 'Reviewing code professionally',
        bullets: [
          'Read the requirement first, then the diff. Do not start with formatting preferences.',
          'Ask questions when intent is unclear instead of assuming the author is wrong.',
          'Separate blocking issues from optional suggestions and label them clearly.',
          'Look for security issues: unvalidated input, exposed secrets, missing authorization, and unsafe file handling.',
          'Approve only when the change meets the requirement and has evidence of testing.',
        ],
      },
      {
        heading: 'Common mistakes to avoid',
        bullets: [
          'Working directly on main and pushing untested changes.',
          'Committing node_modules, build output, or .env files.',
          'Mixing unrelated changes into one pull request.',
          'Using commit messages such as “update”, “fix”, or “asdf”.',
          'Force-pushing a shared branch without warning the team.',
          'Resolving merge conflicts by deleting the other person’s work.',
        ],
      },
      {
        heading: 'Recovery quick reference',
        bullets: [
          'Inspect status before every commit: git status.',
          'Review staged changes: git diff --staged.',
          'Undo the last local commit while keeping changes: git reset --soft HEAD~1.',
          'Discard an uncommitted file change carefully: git restore <file>.',
          'Move a commit to a new branch: git branch feature-name, then reset the original branch.',
          'When unsure, create a backup branch before any history rewrite.',
        ],
      },
    ],
    takeaways: [
      'One task, one branch, one focused pull request.',
      'Commit in small logical steps with messages that explain the result.',
      'Never commit secrets or generated dependencies.',
      'A reviewer needs context, screenshots, and test evidence.',
      'When in doubt, create a backup branch before rewriting history.',
    ],
  },
  {
    referenceId: 'EDS/LM/03',
    title: 'REST API and MongoDB Engineering Playbook',
    category: 'Learning Notes',
    description:
      'How to design, validate, secure, and test a production-style Express and MongoDB API.',
    fileName: 'elite-rest-api-mongodb-playbook.pdf',
    estimatedMinutes: 14,
    intro:
      'Most internship projects include an API. A working endpoint is not enough: it must be predictable, validated, authorized, and observable. This playbook gives you a repeatable approach for Express, Mongoose, and MongoDB work.',
    sections: [
      {
        heading: 'Start with the API contract',
        body:
          'Write down the request and response before writing the handler. The contract is the agreement between frontend, backend, and tests.',
        bullets: [
          'Define the method, path, purpose, authentication requirement, and allowed roles.',
          'List required fields, optional fields, types, and validation rules.',
          'Show a success response and every expected error response.',
          'Use plural nouns for collections: /api/interns, /api/courses, /api/assignments.',
          'Keep naming consistent: camelCase in JSON, clear query parameters, and predictable pagination.',
        ],
      },
      {
        heading: 'Choose status codes deliberately',
        bullets: [
          '200 for a successful read or update; 201 when a resource is created.',
          '204 when the operation succeeded and there is no response body.',
          '400 for malformed input; 401 when authentication is missing or invalid.',
          '403 when the user is authenticated but not allowed to perform the action.',
          '404 when the resource does not exist or is intentionally hidden from the caller.',
          '409 for conflicts such as duplicate unique values; 422 for semantically invalid input.',
          '500 only for unexpected server failures. Never use it for validation errors.',
        ],
      },
      {
        heading: 'Validate every request',
        body:
          'Never trust the client. Validate params, query strings, JSON bodies, uploaded files, and headers that affect behaviour.',
        bullets: [
          'Use a schema library such as Zod and reject unknown or malformed fields.',
          'Coerce numbers and dates explicitly; do not rely on JavaScript’s loose comparisons.',
          'Validate MongoDB ObjectIds before querying with them.',
          'Limit string lengths and file sizes to prevent abuse.',
          'Return a consistent error shape with a message and a machine-readable code.',
          'Test invalid requests, not only the happy path.',
        ],
      },
      {
        heading: 'Authentication and authorization are different',
        body:
          'Authentication answers “who are you?”. Authorization answers “are you allowed to do this?”. Every protected route needs both.',
        bullets: [
          'Hash passwords with bcrypt and never return password hashes in responses.',
          'Keep access tokens short-lived and store refresh tokens securely.',
          'Verify that the caller owns the resource or has an allowed staff role.',
          'Do not rely on a hidden frontend button as a security control.',
          'Log important administrative actions to an audit trail.',
        ],
      },
      {
        heading: 'Model data with the query in mind',
        bullets: [
          'Embed data when it is always read together and does not grow without limit.',
          'Reference data when it is shared, large, or updated independently.',
          'Add unique indexes for business identifiers such as email, internCode, or certificateId.',
          'Add compound indexes that match real query patterns, then verify with explain().',
          'Use timestamps for created and updated records.',
          'Avoid unbounded arrays inside a single document.',
        ],
      },
      {
        heading: 'Handle errors centrally',
        bullets: [
          'Throw typed application errors from controllers or services.',
          'Centralize error formatting so every endpoint returns the same shape.',
          'Do not leak stack traces, database internals, or credentials to clients.',
          'Log the internal cause with enough context for debugging.',
          'Handle promise rejections; never leave an async route without error propagation.',
        ],
      },
      {
        heading: 'Security checklist',
        bullets: [
          'Secrets come from environment variables, never source code.',
          'CORS allows only known frontend origins.',
          'Rate-limit login and sensitive endpoints.',
          'Validate uploaded MIME types and file sizes; stream private files through authorized endpoints.',
          'Set safe security headers and disable caching for private API responses.',
          'Keep dependencies patched and review install scripts before approving them.',
        ],
      },
      {
        heading: 'Test before you call it done',
        bullets: [
          'Use curl or an API client to exercise success, validation, unauthorized, and forbidden cases.',
          'Check that a second user cannot read or modify the first user’s private records.',
          'Verify that duplicate unique values produce a clean conflict response.',
          'Confirm that a deleted or missing record returns 404.',
          'Run the full test suite and record the result in your README or pull request.',
        ],
      },
    ],
    takeaways: [
      'Design the contract before the handler.',
      'Validate params, body, files, and query strings.',
      'Authentication is not authorization.',
      'Indexes must follow real query patterns.',
      'Test the failure cases, especially cross-user access.',
    ],
  },
  {
    referenceId: 'EDS/LM/04',
    title: 'React and TypeScript Project Playbook',
    category: 'Learning Notes',
    description:
      'A practical guide to component structure, server state, forms, accessibility, and performance in React projects.',
    fileName: 'elite-react-typescript-project-playbook.pdf',
    estimatedMinutes: 12,
    intro:
      'React projects become difficult to maintain when components mix layout, data fetching, validation, and business rules. This playbook gives you a small set of conventions that keep a TypeScript application readable as it grows.',
    sections: [
      {
        heading: 'Recommended project structure',
        bullets: [
          'components/ui for reusable primitives such as Button, Badge, Modal, and EmptyState.',
          'pages or features for route-level screens and their feature-specific components.',
          'services for API clients and data-access functions.',
          'hooks for reusable stateful logic.',
          'types for shared domain models; utils for pure helpers.',
          'Keep files close to the feature that owns them, and avoid a single giant components folder.',
        ],
      },
      {
        heading: 'Component design rules',
        bullets: [
          'One component should have one clear responsibility.',
          'Prefer small composable components over deeply nested conditional JSX.',
          'Type props explicitly and avoid any. Use discriminated unions for variants and states.',
          'Keep presentation separate from data fetching where practical.',
          'Use early returns for loading, error, and empty states.',
          'Do not copy the same validation or formatting logic into multiple screens.',
        ],
      },
      {
        heading: 'Choose the right kind of state',
        body:
          'Most bugs come from putting server data in the wrong place or duplicating state that can be derived.',
        bullets: [
          'Local UI state: open/closed modals, active tabs, temporary form input.',
          'Server state: records loaded from the API. Use a query library, not useState plus useEffect.',
          'URL state: filters, search terms, and pagination that should survive refresh or be shareable.',
          'Global client state only for genuinely cross-cutting concerns such as the authenticated user.',
          'Derive values during render instead of storing redundant copies.',
        ],
      },
      {
        heading: 'A clean TanStack Query pattern',
        bullets: [
          'Give every query a stable, descriptive key such as [“interns”, filters].',
          'Keep the fetcher in a service function so it can be reused and tested.',
          'Invalidate the affected query keys after a successful mutation.',
          'Show a skeleton or loading state on first load, not on every background refetch.',
          'Handle empty and error states explicitly; never render a blank screen.',
          'Disable a query when required parameters are missing.',
        ],
      },
      {
        heading: 'Forms with React Hook Form and Zod',
        bullets: [
          'Define the schema once and infer the TypeScript form type from it.',
          'Show field-level errors next to the field, not only in a global banner.',
          'Disable the submit button while the request is in flight to prevent duplicates.',
          'Reset the form only after the server confirms success.',
          'Keep server-side validation even when the client validates the same rules.',
          'Use clear labels and helpful placeholders; do not rely on placeholder text as the only label.',
        ],
      },
      {
        heading: 'Accessibility checklist',
        bullets: [
          'Every input has a visible label connected to it.',
          'Interactive elements are real buttons or links, not clickable divs.',
          'Keyboard focus is visible and the tab order is logical.',
          'Images have meaningful alt text, or empty alt text when decorative.',
          'Colour is not the only way to communicate status.',
          'Modals trap focus, close with Escape, and return focus to the trigger.',
          'Text and controls meet practical contrast and touch-target sizes on mobile.',
        ],
      },
      {
        heading: 'Performance checklist',
        bullets: [
          'Measure before optimising. Use the browser performance panel and production build.',
          'Split large routes with dynamic imports when the bundle is heavy.',
          'Avoid unnecessary re-renders caused by unstable object props or context values.',
          'Paginate large lists and virtualise only when the dataset justifies it.',
          'Compress images and serve appropriately sized assets.',
          'Do not ship development logs, source maps, or unused dependencies to production by accident.',
        ],
      },
      {
        heading: 'Debugging sequence',
        bullets: [
          'Reproduce the issue with the smallest possible set of steps.',
          'Check the browser console and network panel before changing code.',
          'Confirm the request payload, status code, and response body.',
          'Add a temporary breakpoint or log at the boundary between UI and data.',
          'Check whether the problem is rendering, state, or data.',
          'Remove temporary debugging code before committing.',
        ],
      },
    ],
    takeaways: [
      'Keep layout, data access, and business rules separate.',
      'Use a query library for server state instead of useEffect chains.',
      'Type props and API responses; avoid any.',
      'Design loading, empty, and error states before the happy path.',
      'Accessibility and performance are part of correctness.',
    ],
  },
  {
    referenceId: 'EDS/LM/05',
    title: 'Assignment Submission and Evaluation Rubric',
    category: 'Assignment References',
    description:
      'Exactly what to submit, how reviewers score your work, and how to avoid common evidence gaps.',
    fileName: 'elite-assignment-submission-rubric.pdf',
    estimatedMinutes: 8,
    intro:
      'An assignment is judged on the evidence you provide. A strong implementation with a missing README, no test evidence, or a broken live link will lose marks. Use this guide as the final checklist before every submission.',
    sections: [
      {
        heading: 'The complete submission package',
        bullets: [
          'Source code in a clean Git repository with a sensible commit history.',
          'A README that explains setup, features, architecture, and known limitations.',
          'A live deployment link when the assignment requires one.',
          'Test evidence: automated test output, manual test notes, or both.',
          'A short demo video or annotated screenshots for UI work.',
          'Any required written reflection or progress note.',
        ],
      },
      {
        heading: 'README requirements',
        bullets: [
          'Project title and one-paragraph description.',
          'Tech stack and key libraries.',
          'Prerequisites and exact setup commands.',
          'Environment variables with example values that contain no real secrets.',
          'How to run the app, tests, and production build.',
          'Feature list and the main user workflow.',
          'Screenshots for UI projects.',
          'Known limitations and what you would improve next.',
        ],
      },
      {
        heading: 'Evidence of testing',
        body:
          'Reviewers do not need a perfect test suite, but they do need proof that the main workflow was exercised.',
        bullets: [
          'List the test commands you ran and the final result.',
          'Cover the happy path, validation errors, unauthorized access, and empty states.',
          'For API work, include example requests and responses.',
          'For UI work, include screenshots at mobile and desktop widths.',
          'If a test could not be run, explain why and provide the closest manual evidence.',
        ],
      },
      {
        heading: 'Demo video guidance',
        bullets: [
          'Keep it under five minutes and start with the user problem.',
          'Show the main workflow end to end using realistic data.',
          'Narrate decisions, not every mouse movement.',
          'Show one error or edge case being handled correctly.',
          'End with the live URL and repository URL on screen.',
        ],
      },
      {
        heading: 'Evaluation rubric',
        body:
          'The exact weights are shown on each assignment, but reviewers consistently look for the following.',
        bullets: [
          'Requirements: every stated feature is present and behaves correctly.',
          'Correctness: realistic edge cases are handled without crashes or silent failures.',
          'Code quality: readable structure, meaningful names, and no abandoned debugging code.',
          'Security: input validation, protected routes, safe secrets, and correct ownership checks.',
          'Testing: credible evidence that the main workflow and failure paths were exercised.',
          'Communication: clear README, useful commits, concise demo, and professional response to feedback.',
          'Initiative: sensible improvements that do not break scope or hide incomplete requirements.',
        ],
      },
      {
        heading: 'Academic integrity',
        bullets: [
          'Write your own implementation and be able to explain every part of it.',
          'Cite tutorials, documentation, libraries, and AI-assisted snippets that you adapted.',
          'Do not copy another intern’s repository or share your solution for reuse.',
          'Do not fabricate test results, screenshots, deployment links, or commit history.',
          'If you are unsure whether a shortcut is acceptable, ask before submitting.',
        ],
      },
      {
        heading: 'Late work and resubmission',
        bullets: [
          'Tell your mentor before the deadline if you are at risk of missing it.',
          'Submit what is working rather than nothing; partial evidence is easier to review.',
          'Use feedback as a checklist and resubmit only the requested changes plus a short summary.',
          'Repeated unexcused late submissions may affect completion approval.',
        ],
      },
      {
        heading: 'Final self-check',
        bullets: [
          'A new person can clone the repository and run it using only the README.',
          'No secrets, personal data, or node_modules are committed.',
          'The live link works in a private browser window.',
          'The main workflow works on mobile and desktop where relevant.',
          'The submission form contains the correct repository, live URL, and notes.',
          'You can explain your architecture and trade-offs without reading the code.',
        ],
      },
    ],
    takeaways: [
      'Submit evidence, not just code.',
      'A reproducible README is part of the deliverable.',
      'Test the happy path and the failure paths.',
      'Cite borrowed material and be able to explain your work.',
      'Use the rubric as your pre-submission checklist.',
    ],
  },
  {
    referenceId: 'EDS/LM/06',
    title: 'Final Project Delivery and Deployment Checklist',
    category: 'Project Resources',
    description:
      'A production-readiness checklist covering security, configuration, deployment, verification, and handover.',
    fileName: 'elite-final-project-delivery-checklist.pdf',
    estimatedMinutes: 10,
    intro:
      'A project is not finished when it works on your laptop. Delivery means that another person can access it, use it, and understand it without your local setup. Use this checklist before you mark your capstone complete.',
    sections: [
      {
        heading: 'Definition of done',
        bullets: [
          'Every required feature is implemented and verified against the acceptance criteria.',
          'The application builds from a clean checkout using documented commands.',
          'The deployed version uses the production database and production environment variables.',
          'The main workflow succeeds for each relevant role.',
          'Known limitations are written down honestly.',
          'The repository, live URL, and demo evidence are submitted in the portal.',
        ],
      },
      {
        heading: 'Pre-deployment security review',
        bullets: [
          'No .env file, token, password, or private key is committed.',
          'All secrets live in the hosting platform’s environment settings.',
          'CORS allows only the exact frontend origins in use.',
          'Rate limiting is enabled for authentication and sensitive endpoints.',
          'File uploads validate size, type, and ownership before storage or download.',
          'Private documents are streamed through authorized endpoints, not exposed as public static files.',
          'Error responses do not reveal stack traces or database details.',
        ],
      },
      {
        heading: 'Environment configuration',
        bullets: [
          'Set the production API URL and application URL explicitly.',
          'Use separate development and production databases.',
          'Confirm JWT secrets are long, random, and different from development values.',
          'Check email and SMTP settings if the application sends notifications.',
          'Document every required variable in .env.example without real values.',
          'Redeploy after changing environment variables that are read at build time.',
        ],
      },
      {
        heading: 'Database readiness',
        bullets: [
          'Create required indexes and confirm that important queries use them.',
          'Seed only the reference data that production truly needs.',
          'Back up or export data before destructive migrations.',
          'Verify that the production database user has the minimum required permissions.',
          'Check connection pooling and timeout settings for the hosting environment.',
        ],
      },
      {
        heading: 'Build and deploy',
        bullets: [
          'Run the production build locally and fix all type or bundling errors.',
          'Confirm the deployment command uses the same package manager and lockfile as development.',
          'Deploy from a clean branch and record the commit hash.',
          'Watch the deployment logs for warnings, missing variables, and migration errors.',
          'Confirm that serverless cold starts still allow the database connection and file streaming to work.',
        ],
      },
      {
        heading: 'Post-deployment verification',
        bullets: [
          'Open the public URL in a private browser window and complete a real login.',
          'Test the primary workflow for admin, mentor, and student roles where applicable.',
          'Check mobile layout, keyboard navigation, and visible focus states.',
          'Verify that protected files cannot be accessed by another user who changes the URL id.',
          'Confirm that password reset, notifications, and email links point to the production domain.',
          'Check the health endpoint and database connection status.',
        ],
      },
      {
        heading: 'Handover package',
        bullets: [
          'Final README with setup, architecture, scripts, and environment variables.',
          'Link to the live deployment and a demo video.',
          'List of test accounts with non-sensitive sample credentials for reviewers.',
          'Known issues and suggested next improvements.',
          'Database backup location or export instructions, if relevant.',
          'Short release note describing what is included in the final version.',
        ],
      },
      {
        heading: 'Common delivery failures',
        bullets: [
          'The app only works with localhost URLs or development secrets.',
          'The frontend calls an API URL that is not reachable from the browser.',
          'The deployed database is empty because seeds were never run.',
          'Uploaded files disappear after a restart because they were stored on local disk.',
          'The README omits a required environment variable or migration step.',
          'The live link works but the reviewer cannot sign in with the documented account.',
        ],
      },
    ],
    takeaways: [
      'Finished means reproducible, secure, deployed, and documented.',
      'Test the deployed application with production data paths.',
      'Keep private files behind authorization checks.',
      'Record the exact commit and environment used for the release.',
      'Hand over enough context that someone else can continue the work.',
    ],
  },
];
