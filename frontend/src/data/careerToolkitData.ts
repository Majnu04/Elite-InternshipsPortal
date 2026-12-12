export interface ResumeCheckItem {
  key: string;
  label: string;
  tip: string;
}

export const RESUME_AUDIT_ITEMS: ResumeCheckItem[] = [
  {
    key: 'one_page',
    label: 'Resume fits cleanly on 1 page with single-column ATS layout',
    tip: 'Avoid multi-column tables, graphics, or progress-bar skill ratings that confuse ATS parsers.',
  },
  {
    key: 'xyz_bullets',
    label: 'Every project & internship bullet starts with a strong action verb + metric',
    tip: 'Use Action Verb + System Built + Tech Stack + Quantified Outcome (latency, time saved, records, coverage).',
  },
  {
    key: 'live_links',
    label: 'Header includes clickable GitHub, LinkedIn, and live project demo URLs',
    tip: 'Verify every link resolves with 200 OK and repos contain clear setup READMEs.',
  },
  {
    key: 'skills_honest',
    label: 'Skills grouped clearly (Languages, Frameworks, Databases, Cloud) & interview-ready',
    tip: 'Remove tools you only watched a 10-minute video on; keep what you can defend cleanly.',
  },
  {
    key: 'tailored_top',
    label: 'Top third mirrors target role keywords accurately',
    tip: 'Match terminology from target job descriptions honestly across Summary and top project.',
  },
  {
    key: 'clean_pdf',
    label: 'Exported as selectable-text PDF (Firstname_Lastname_Resume.pdf)',
    tip: 'Never submit scanned image PDFs; verify text selects cleanly in a PDF viewer.',
  },
  {
    key: 'linkedin_headline',
    label: 'LinkedIn headline states Target Role + Top 3 Skills + Domain Proof',
    tip: 'Avoid vague "Student at X" headlines; make search keywords immediately visible.',
  },
  {
    key: 'linkedin_featured',
    label: 'LinkedIn Featured section pins top 2 deployed project links or case studies',
    tip: 'Recruiters verify practical work rapidly when live links and screenshots sit upfront.',
  },
];

export interface InterviewQuestionItem {
  id: string;
  track: 'HR & Behavioral' | 'Full Stack & Web' | 'Data, AI & ML' | 'Cloud, DevOps & Security' | 'Python, Java, QA & UI/UX';
  difficulty: 'Starter' | 'Intermediate' | 'Advanced';
  question: string;
  lookingFor: string[];
  sampleOutline: string;
}

export const INTERVIEW_QUESTION_BANK: InterviewQuestionItem[] = [
  {
    id: 'hr-intro',
    track: 'HR & Behavioral',
    difficulty: 'Starter',
    question: 'Tell me about yourself and walk me through your internship work.',
    lookingFor: [
      'Concise 60–90 second structure (Present role -> Key technical builds -> Future direction)',
      'Clear ownership of what YOU built rather than vague team summaries',
      'Connects internship domain directly to the target role',
    ],
    sampleOutline:
      'I am currently completing my internship at Elite Digital Solutions focused on [Domain]. Most recently I designed and implemented [Core Feature/Project] using [Stack], improving [Metric/Reliability]. Before this I built [Academic/Personal Project], and I am excited to contribute to teams building [Target Domain Systems].',
  },
  {
    id: 'hr-bug',
    track: 'HR & Behavioral',
    difficulty: 'Intermediate',
    question: 'Describe a difficult bug or blocker you faced and how you resolved it.',
    lookingFor: [
      'Systematic root-cause diagnosis instead of random trial-and-error',
      'What logs, tests, or reproduction steps isolated the bug',
      'Preventive guardrail added afterward so the issue would not recur',
    ],
    sampleOutline:
      'Situation: Feature X failed intermittently in production/staging. Task: Diagnose root cause without breaking live users. Action: Inspected network/runtime logs, reproduced locally in an isolated test case, fixed the underlying race/validation bug. Result: Verified fix with automated tests and eliminated the failure.',
  },
  {
    id: 'hr-feedback',
    track: 'HR & Behavioral',
    difficulty: 'Starter',
    question: 'Tell me about a time you received critical feedback from a mentor or code reviewer.',
    lookingFor: [
      'Open, ego-free attitude toward feedback',
      'Concrete action taken to improve code quality or communication',
      'Measurable habit adopted going forward',
    ],
    sampleOutline:
      'During a mid-term review, my mentor noted my component/API logic was tightly coupled and lacked negative validation tests. I refactored the handler into smaller helper functions, added Zod boundary checks and unit tests, and applied that checklist to all subsequent submissions.',
  },
  {
    id: 'fs-auth',
    track: 'Full Stack & Web',
    difficulty: 'Intermediate',
    question: 'Explain the difference between 401 Unauthorized and 403 Forbidden, and how you prevent IDOR.',
    lookingFor: [
      'Clear distinction: 401 = missing/invalid credentials; 403 = valid user lacks permission',
      'Never rely on hiding frontend routes/buttons alone',
      'Backend enforces role checks AND record ownership (req.user._id === resource.ownerId)',
    ],
    sampleOutline:
      'Return 401 when no valid JWT/session exists. Return 403 when an authenticated student tries accessing admin endpoints or another student’s document ID. Always verify ownership inside the Express controller against the authenticated user ID.',
  },
  {
    id: 'fs-perf',
    track: 'Full Stack & Web',
    difficulty: 'Intermediate',
    question: 'How do you keep React dashboards fresh after a mutation and avoid N+1 API/database queries?',
    lookingFor: [
      'TanStack Query cache invalidation on mutation success',
      'Batching database child lookups with $in or aggregation pipelines instead of querying inside loops',
      'Explicit loading, empty, and error states',
    ],
    sampleOutline:
      'On the client, useMutation invalidates affected query keys so lists/counts refetch cleanly. On the backend, fetch related records in bulk via MongoDB $in / aggregation and index query fields via ESR compound keys.',
  },
  {
    id: 'data-leakage',
    track: 'Data, AI & ML',
    difficulty: 'Intermediate',
    question: 'What is ML data leakage, and how do you make an ETL or ML pipeline reproducible?',
    lookingFor: [
      'Splitting train/test BEFORE fitting scalers, imputers, or encoders via sklearn Pipeline',
      'Chronological splitting for time-dependent data',
      'Idempotent ETL partitions/upserts so retries never create duplicates',
    ],
    sampleOutline:
      'Leakage occurs when future or test-set info enters training (like fitting StandardScaler before train_test_split). Wrap preprocessing inside sklearn ColumnTransformer + Pipeline, and design ETL pipelines around idempotent partition overwrites.',
  },
  {
    id: 'ai-rag',
    track: 'Data, AI & ML',
    difficulty: 'Intermediate',
    question: 'How does RAG reduce LLM hallucinations compared to raw prompting, and how do you evaluate it?',
    lookingFor: [
      'Grounds answers in retrieved verified document chunks with inline citations',
      'Explicit refusal rules when context is insufficient',
      'Measuring Retrieval Recall@K separately from Answer Faithfulness on an eval set',
    ],
    sampleOutline:
      'RAG chunks authoritative docs into vector/hybrid search indexes, retrieves top-k snippets at query time, and constrains generation strictly to cited snippets. Evaluate retrieval recall and faithfulness separately across 20+ edge prompts.',
  },
  {
    id: 'cloud-sec',
    track: 'Cloud, DevOps & Security',
    difficulty: 'Intermediate',
    question: 'How do you deploy cloud infrastructure without hardcoding static database keys or admin secrets?',
    lookingFor: [
      'Short-lived OIDC / Managed Identity credentials over static access keys',
      'Environment separation between staging and production',
      'Least-privilege IAM/firewall rules blocking 0.0.0.0/0 on database ports',
    ],
    sampleOutline:
      'Use OIDC federation / Managed Identities for CI and Azure Key Vault access, inject secrets strictly through encrypted runtime config vars, and isolate managed databases behind private subnets / trusted IP rules with TLS.',
  },
  {
    id: 'devops-ci',
    track: 'Cloud, DevOps & Security',
    difficulty: 'Intermediate',
    question: 'Why promote immutable SHA-tagged build artifacts across staging and production?',
    lookingFor: [
      'Build-once eliminates dependency drift between staging validation and production',
      'Enables fast deterministic rollbacks to prior known-good artifacts',
      'Paired with post-deploy /api/health smoke verification',
    ],
    sampleOutline:
      'Rebuilding from scratch for production risks pulling different transitive packages. Tagging one verified build artifact by Git SHA guarantees staging-tested bits match production and simplifies instant rollback.',
  },
  {
    id: 'qa-uiux-core',
    track: 'Python, Java, QA & UI/UX',
    difficulty: 'Starter',
    question: 'How do you ensure code quality across Java/Python APIs, UI design, and E2E automation?',
    lookingFor: [
      'Boundary value testing + DTO/Pydantic validation separating API contracts from DB schemas',
      'Non-flaky semantic Playwright locators (getByRole/getByLabel) instead of sleep()',
      'Accessible 4.5:1 contrast, mobile-first states (empty/loading/error), and clear error handling',
    ],
    sampleOutline:
      'Validate boundaries at every API edge (Pydantic/Bean Validation DTOs), design empty/error/mobile states upfront with AA contrast, and verify critical user flows via deterministic Playwright role locators.',
  },
];

export interface RoadmapStage {
  stage: string;
  title: string;
  focus: string;
  actions: string[];
}

export const CAREER_ROADMAP_STAGES: RoadmapStage[] = [
  {
    stage: 'Phase 1 · Weeks 1–3',
    title: 'Engineering Hygiene & Track Foundations',
    focus: 'Establish clean Git habits, environment setup, and core domain fundamentals.',
    actions: [
      'Set up clean GitHub profile with pinned repositories and clear READMEs',
      'Complete first course module lessons & quizzes with >=80% score',
      'Deliver Milestone 1 task cleanly ahead of deadline',
    ],
  },
  {
    stage: 'Phase 2 · Weeks 4–7',
    title: 'Production Build & Mentor Code Reviews',
    focus: 'Ship real full-lifecycle features, handle edge cases, and iterate on mentor feedback.',
    actions: [
      'Implement input validation, error handling, and security/data checks',
      'Draft 2 technical STAR stories from real debugging and review experiences',
      'Complete Milestone 2 practical project and address feedback promptly',
    ],
  },
  {
    stage: 'Phase 3 · Weeks 8–10',
    title: 'Portfolio Polish, Resume & Mock Interviews',
    focus: 'Convert completed internship deliverables into recruiter-ready proof.',
    actions: [
      'Score >=80% on the ATS Resume & LinkedIn Audit checklist',
      'Practice at least 6 domain + HR interview questions with the timer',
      'Publish live demos and verify all GitHub & deployment links work',
    ],
  },
  {
    stage: 'Phase 4 · Weeks 11–12',
    title: 'Capstone Approval, Certification & Job Search Launch',
    focus: 'Earn verified completion credentials and run structured role applications.',
    actions: [
      'Finish Capstone submission, mentor evaluation, and certificate verification',
      'Shortlist 15–20 aligned target roles and tailor top resume third per application',
      'Send concise, proof-driven outreach messages to alumni and engineering leads',
    ],
  },
];
