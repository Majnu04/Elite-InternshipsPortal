import type { ICareerResource } from '../models/CareerResource';

type CareerCategory = ICareerResource['category'];

export interface CareerResourceSeed {
  title: string;
  category: CareerCategory;
  summary: string;
  content: string;
  externalUrl?: string;
  targetDomain?: string;
}

/**
 * Professional career-development library for Elite Intern Portal.
 *
 * These resources are practical, intern-friendly, and written for early-career
 * candidates targeting software, data, cloud, design, and business roles.
 * `seedCareerResources.ts` publishes them idempotently.
 */
export const CAREER_RESOURCES: CareerResourceSeed[] = [
  {
    title: 'The One-Page Resume Playbook for Early-Career Engineers',
    category: 'Resume Preparation',
    summary:
      'A recruiter-ready resume structure, measurable bullet formula, ATS checklist, and the mistakes that get profiles rejected.',
    content: `A recruiter often spends only 6–10 seconds on the first scan. Your resume must make three things obvious immediately: what role you want, what you can do, and proof that you have done it.

THE ONE-PAGE STRUCTURE
1. Header — Name, target role, city, phone, professional email, GitHub, LinkedIn, and portfolio.
2. Summary (2–3 lines) — Your target role, strongest skills, and one proof point. Skip generic phrases such as "hardworking individual".
3. Skills — Group into Languages, Frameworks, Databases, Tools, and Cloud. Only list what you can discuss in an interview.
4. Projects — Two or three substantial projects with a problem, your contribution, stack, and measurable outcome.
5. Experience / Internships — Reverse chronological. Include freelance, open-source, college leadership, or teaching work if relevant.
6. Education — Degree, institution, dates, and only meaningful coursework or academic achievements.
7. Certifications / Achievements — Keep this short and relevant.

THE BULLET FORMULA
Action verb + what you built + technology used + measurable result.
Example: "Built a role-based internship portal with React, Express, and MongoDB, reducing manual onboarding work by 40% for 120 interns."
Weak: "Worked on a web application using React."
Strong: "Designed 12 reusable React components and cut duplicate UI code by 30% across three admin screens."

PROJECT DESCRIPTION TEMPLATE
• Problem: What user or business problem did the project solve?
• Build: What did you design or implement personally?
• Stack: Which technologies were central?
• Impact: What changed because of your work? Use numbers when honest: users, time saved, latency, test coverage, records processed.

ATS AND FORMATTING CHECKLIST
• Use a single-column layout. Avoid tables, text boxes, icons for critical information, and graphics.
• Use standard headings: Summary, Skills, Experience, Projects, Education.
• Submit as a PDF unless the employer asks for another format.
• Use a clean font such as Calibri, Arial, or Inter at 10–12pt.
• Keep file name professional: Firstname_Lastname_Resume.pdf.
• Put the most relevant content above the fold.
• Spell out acronyms once, then use the short form consistently.

QUALITY CHECKLIST
• Every bullet starts with a strong verb: built, designed, automated, reduced, migrated, tested, improved.
• Every claim is something you can defend in an interview.
• No personal data such as Aadhaar, PAN, date of birth, marital status, or full address.
• No photo, no "references available on request", and no outdated tools you cannot explain.
• Links work and repositories have a README.
• A friend can explain your role after reading the resume for 30 seconds.

COMMON MISTAKES
• Listing every technology you have ever touched instead of the ones relevant to the role.
• Using the same resume for every application without matching the top skills.
• Hiding real work because it was a college project; a well-documented project is valid proof.
• Writing long paragraphs instead of scannable bullets.
• Claiming team outcomes as entirely personal achievements.

Before applying, tailor the top third of the resume to the job description: mirror the role title, reorder skills, and move the most relevant project first.`,
    externalUrl: 'https://www.linkedin.com/help/linkedin/answer/a507508',
    targetDomain: 'Software Engineering',
  },
  {
    title: 'LinkedIn Profile Optimization for Interns and Early-Career Candidates',
    category: 'LinkedIn Improvement',
    summary:
      'Turn your LinkedIn profile into a credible professional profile with a strong headline, proof-driven projects, and focused activity.',
    content: `LinkedIn is not a copy of your resume. It is a searchable professional profile that should help recruiters understand your direction and verify your work.

1. PROFILE PHOTO AND BANNER
• Use a clear, well-lit headshot with a plain background.
• Wear what you would wear to a professional interview.
• Use a simple banner that reflects your field, not a random quote.
• Keep your name and location accurate so search results are relevant.

2. HEADLINE FORMULA
Role or direction + core skills + value.
Examples:
• "Frontend Developer | React, TypeScript, Tailwind | Building accessible web interfaces"
• "Data Analyst Intern | SQL, Python, Power BI | Turning messy data into decisions"
• "Cloud & Security Enthusiast | AWS, Linux, Terraform | Learning in public"
Avoid: "Student at XYZ College" as the entire headline. Add direction and skills.

3. ABOUT SECTION
Write 3–5 short paragraphs:
• What you do and the kind of role you are targeting.
• Your strongest technical or analytical skills.
• One or two projects with a concrete result.
• What you are learning now.
• A clear invitation: "Open to internship and entry-level opportunities in..."
Use first person. Keep it readable, not a wall of keywords.

4. EXPERIENCE AND PROJECTS
• Add internships, freelance work, open-source contributions, and meaningful college projects.
• Describe outcomes, not attendance. "Built X using Y, improving Z" beats "Responsible for tasks".
• Add media: screenshots, GitHub links, live demos, or a short project walkthrough.
• For each project, state the problem, your contribution, the stack, and the result.

5. SKILLS AND ENDORSEMENTS
• Pin the three skills most relevant to your target role.
• Keep the list honest and ordered by strength.
• Ask mentors or teammates to endorse skills only after they have seen your work.
• Do not list a skill you cannot answer a basic interview question about.

6. ACTIVITY AND VISIBILITY
• Follow companies, engineering leaders, and communities in your target domain.
• Comment thoughtfully on posts instead of only liking them.
• Share one useful update every two weeks: a project milestone, a lesson learned, or a concise technical note.
• Avoid engagement bait, political arguments, and unverified claims.

7. JOB SEARCH SETTINGS
• Turn on "Open to work" for the right role types if appropriate.
• Add your target locations and work preferences.
• Keep your contact email professional.
• Connect with alumni, mentors, and people doing the job you want, with a short personal note.

WEEKLY ROUTINE
• Monday: update one section or project.
• Wednesday: send five personalised connection requests.
• Friday: comment on three relevant posts and save two useful resources.
• Monthly: review analytics to see which profile sections and posts get attention.

QUALITY CHECKLIST
• Headline explains your direction in one glance.
• About section has a clear target role.
• At least two projects have links and outcomes.
• Profile and banner look professional on mobile.
• No spelling mistakes in the top three sections.
• Custom URL is clean: linkedin.com/in/firstname-lastname.`,
    externalUrl: 'https://www.linkedin.com/help/linkedin',
    targetDomain: 'Career Readiness',
  },
  {
    title: 'The 7-Day Interview Preparation Sprint',
    category: 'Interview Preparation',
    summary:
      'A practical one-week plan covering company research, self-introduction, technical revision, mock interviews, and follow-up.',
    content: `Interview preparation is not last-minute memorisation. It is a short, focused sprint that builds evidence, fluency, and confidence.

DAY 1 — UNDERSTAND THE ROLE AND COMPANY
• Read the job description and highlight the top five required skills.
• Research the company: product, customers, recent news, competitors, and engineering culture.
• Write down why this role and why this company in three specific sentences.
• Identify the interview format: HR screen, technical round, take-home, system design, or panel.

DAY 2 — BUILD YOUR STORY BANK
Prepare six stories using the STAR format: Situation, Task, Action, Result.
• A project you are proud of.
• A difficult bug or failure you resolved.
• A disagreement or conflict you handled professionally.
• A deadline you protected under pressure.
• A time you learned a new technology quickly.
• A time you improved a process or helped a teammate.
For each story, include one measurable result and one lesson learned.

DAY 3 — REVISE FUNDAMENTALS
• Review the core stack listed in the job description.
• Practise explaining your project architecture without reading notes.
• Revise data structures, API fundamentals, database basics, and testing.
• Prepare two questions about the team, product, or technical challenges.
• Do not memorise answers word-for-word; practise the structure and key points.

DAY 4 — PRACTISE OUT LOUD
• Record a two-minute self-introduction.
• Run a mock interview with a friend or mentor.
• Ask for feedback on clarity, pacing, filler words, and eye contact.
• Rehearse your project explanation in three versions: 30 seconds, 2 minutes, and 5 minutes.
• Prepare a whiteboard or shared-document explanation if the round is technical.

DAY 5 — SOLVE REALISTIC PROBLEMS
• Solve two or three problems at the level described in the job post.
• Focus on explaining your reasoning before writing code.
• Practise edge cases, complexity, and testing your solution.
• For non-coding roles, practise case questions, data interpretation, or writing samples.
• Review mistakes and write one learning per problem.

DAY 6 — LOGISTICS AND PRESENCE
• Confirm the time, platform, interviewer names, and joining link.
• Test camera, microphone, internet, and backup connection.
• Choose a clean, well-lit background and professional clothing.
• Keep a notebook, pen, water, and a copy of your resume nearby.
• Plan your route if the interview is in person and arrive early.

DAY 7 — LIGHT REVIEW AND REST
• Review your story bank and questions for the interviewer.
• Do a final check of the job description and company notes.
• Avoid cramming new topics the night before.
• Sleep properly. Arrive mentally fresh.

DURING THE INTERVIEW
• Listen fully before answering.
• If a question is unclear, ask a clarifying question.
• Think aloud for technical problems.
• It is acceptable to say: "I have not used that directly, but here is how I would approach it."
• End with two thoughtful questions and thank the interviewer for their time.

AFTER THE INTERVIEW
• Send a short thank-you email within 24 hours.
• Note the questions you found difficult and improve your story bank.
• Follow up politely if the timeline passes without an update.`,
    targetDomain: 'Career Readiness',
  },
  {
    title: 'Technical Interview Question Bank: Web, API, Database, and Problem Solving',
    category: 'Technical Questions',
    summary:
      'High-frequency technical questions with answer outlines, followed by a structured way to practise them.',
    content: `Use this question bank to practise explaining concepts clearly. Do not memorise definitions; prepare a short answer, one example, and one trade-off.

JAVASCRIPT AND TYPESCRIPT
1. What is the difference between let, const, and var?
Answer outline: scope, hoisting, reassignment, and block behaviour. Prefer const by default, let when reassignment is needed, avoid var in modern code.
2. What is a closure?
Outline: a function remembers variables from its lexical scope even after the outer function returns. Example: a counter or debounced handler.
3. What is the event loop?
Outline: call stack, task queue, microtask queue, and how asynchronous callbacks are scheduled. Mention promises use microtasks.
4. What is the difference between == and ===?
Outline: loose equality performs type coercion; strict equality compares type and value. Use === unless there is a deliberate reason.
5. What does "this" refer to in JavaScript?
Outline: depends on call site; arrow functions capture lexical this; regular functions depend on how they are called.
6. What is the difference between an interface and a type in TypeScript?
Outline: both describe shapes; interfaces are extendable and mergeable; types can express unions and intersections. Choose based on team convention.

REACT AND FRONTEND
7. What is the difference between state and props?
Outline: props are inputs from the parent; state is local data owned by the component. Never mutate either directly.
8. When would you use useEffect?
Outline: synchronising with external systems such as subscriptions, timers, or browser APIs. Do not use it for derived values or basic data fetching when a query library is available.
9. What causes unnecessary re-renders?
Outline: new object or array props, unstable context values, parent re-renders, and state updates that do not change the rendered output.
10. How do you make a React form accessible?
Outline: labels, keyboard navigation, visible focus, field-level errors, and disabling submit during request.
11. What is the difference between client-side and server-side rendering?
Outline: where HTML is produced, time to first content, SEO, hosting cost, and hydration complexity.

API AND BACKEND
12. What is the difference between authentication and authorization?
Outline: authentication identifies the user; authorization decides what they may do. An authenticated user can still receive 403.
13. Which HTTP status codes do you use for validation and permission errors?
Outline: 400 for malformed input, 401 for missing or invalid authentication, 403 for insufficient permission, 404 for missing resources, 409 for conflicts.
14. How do you validate an API request?
Outline: schema validation for params, query, body, and files; reject unknown fields; validate IDs; return a consistent error shape.
15. What is middleware in Express?
Outline: functions that run in order and can read or modify req/res, end the request, or call next. Used for auth, validation, logging, and errors.
16. How do you prevent SQL or NoSQL injection?
Outline: never concatenate user input into queries; use parameterised queries or an ORM; validate and whitelist inputs; restrict database permissions.

DATABASES
17. When do you embed a document and when do you reference it in MongoDB?
Outline: embed when data is read together and bounded; reference when shared, large, or independently updated.
18. What is an index and what does it cost?
Outline: an index speeds reads but consumes storage and slows writes. Match indexes to real query patterns and verify with explain().
19. What is the N+1 query problem?
Outline: one query to fetch a list plus one query per item. Fix with joins, population, batching, or aggregation.

GIT, TESTING, AND SECURITY
20. What is the difference between git fetch and git pull?
Outline: fetch downloads changes; pull fetches and merges or rebases. Prefer a deliberate strategy.
21. What makes a good automated test?
Outline: one behaviour per test, deterministic setup, meaningful assertions, independent state, and fast feedback.
22. What is the difference between unit and integration tests?
Outline: unit tests isolate a small piece; integration tests verify components working together, including real database or API boundaries.
23. How do you store secrets safely?
Outline: environment variables or a secret manager; never in source control; rotate leaked credentials immediately.

PRACTICE METHOD
• Pick five questions per day.
• Answer aloud in 60–90 seconds.
• Write down the weakest part of your explanation.
• Add one real example from your project.
• Revisit the question after two days without notes.
• For coding questions, explain the approach, complexity, edge cases, and test plan before writing code.`,
    externalUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    targetDomain: 'Software Engineering',
  },
  {
    title: 'HR Interview Answers That Sound Professional, Not Rehearsed',
    category: 'HR Interview',
    summary:
      'Frameworks for the most common HR questions, including self-introduction, strengths, weaknesses, conflict, and salary.',
    content: `HR interviews test communication, self-awareness, motivation, and professional judgement. The goal is not a perfect script; it is a clear, honest answer with evidence.

1. TELL ME ABOUT YOURSELF
Use a four-part structure:
• Present: your current role, course, or internship.
• Proof: one or two projects or achievements with a result.
• Direction: the role and domain you are targeting.
• Why here: a specific reason you want this company or role.
Keep it to 90 seconds. Do not repeat your entire resume.

2. WHY DO YOU WANT THIS ROLE?
Connect three things: the work, your skills, and the company.
Example: "I enjoy building reliable backend systems. In my internship I designed validated REST APIs and improved response times by 25%. Your team's focus on developer tooling is exactly where I want to contribute."
Avoid: "I need a job" or "You are a big company."

3. WHAT ARE YOUR STRENGTHS?
Choose two strengths relevant to the role and support each with a short example.
Examples: ownership, structured debugging, clear communication, learning speed, attention to detail.
Use the formula: strength + example + result.

4. WHAT IS YOUR WEAKNESS?
Choose a real, non-fatal weakness and show an active improvement plan.
Good structure: "I used to over-explain in code reviews. I now separate blocking comments from optional suggestions and keep each comment tied to the requirement. My last two reviews were much faster."
Avoid disguised strengths such as "I work too hard" or "I am a perfectionist."

5. TELL ME ABOUT A CONFLICT
Use STAR. Focus on behaviour, not blame.
• Situation: a disagreement about an approach or deadline.
• Action: you listened, clarified the goal, proposed a test or compromise, and escalated only when needed.
• Result: the team delivered and the relationship stayed professional.
Never say you have never had a conflict; say how you handle disagreement.

6. WHY ARE YOU LEAVING YOUR LAST ROLE?
Stay positive and future-focused.
• What you learned.
• What you are looking for next.
• Why this role is the logical next step.
Avoid criticising managers, teammates, or the company.

7. WHERE DO YOU SEE YOURSELF IN FIVE YEARS?
Show ambition and realism.
• Near term: become strong in the core craft and own meaningful work.
• Medium term: deepen a specialisation, mentor juniors, or lead a small project.
• Connect the path to the company's environment without claiming a guaranteed title.

8. WHAT ARE YOUR SALARY EXPECTATIONS?
Research the market first. Give a range, not a single number, and tie it to the role scope.
Example: "Based on my research for this role and my internship experience, I am targeting a range of X to Y. I am open to discussing the complete compensation package."
Do not inflate a number you cannot justify. Do not undersell to seem eager.

9. DO YOU HAVE ANY QUESTIONS FOR US?
Ask two or three thoughtful questions:
• What does success look like in the first 90 days?
• How does the team handle code review and technical decisions?
• What are the biggest priorities for the team this quarter?
• How is feedback delivered and how often?
Avoid questions whose answers are on the first page of the website.

FINAL PROFESSIONAL CHECKLIST
• Join five minutes early and test your equipment.
• Keep answers concise; pause instead of filling silence with "um".
• Use specific examples, not general claims.
• Be honest when you do not know something.
• Send a thank-you note within 24 hours.`,
    targetDomain: 'Career Readiness',
  },
  {
    title: 'Clear Communication at Work: Email, Standups, Updates, and Feedback',
    category: 'Communication Skills',
    summary:
      'Practical templates for professional email, status updates, standups, asking for help, code review, and meeting notes.',
    content: `Communication is part of the deliverable. Clear updates reduce rework, build trust, and make you easier to work with.

1. THE STATUS UPDATE FORMAT
Use three lines:
• Done: what was completed since the last update.
• Next: what you are working on now.
• Blocked: what is preventing progress and what you need.
Example:
"Done: completed the intern profile form and validation.
Next: connecting the API and adding loading/error states.
Blocked: the staging API returns 401 for the test account; I have messaged the backend owner."

2. PROFESSIONAL EMAIL
Subject line: action + topic + urgency.
Example: "Action needed: staging access for intern portal by Friday."
Structure:
• Greeting: Hi Name,
• Context: one sentence on why you are writing.
• Request: what you need, by when, and from whom.
• Evidence: link, screenshot, or exact error.
• Close: thanks and your name.
Keep paragraphs short. Avoid vague subjects such as "Issue" or "Help".

3. DAILY STANDUP
Answer three questions in under 60 seconds:
• What did I complete yesterday?
• What will I complete today?
• Is anything blocking me?
Do not narrate every task. Mention outcomes and decisions.

4. ASKING FOR HELP WITHOUT WASTING TIME
Before asking:
• Reproduce the issue reliably.
• Read the exact error and search the official documentation.
• Try one small experiment and record the result.
Then send:
• Goal.
• What you tried.
• Exact error or behaviour.
• Your best hypothesis.
• The specific question you need answered.

5. CODE REVIEW COMMENTS
Separate blocking issues from suggestions:
• "Blocking: this endpoint does not verify ownership; another user can read the record."
• "Suggestion: this function could be split, but it is not required for this task."
Critique the code, not the person. Explain why a change matters. Link to a standard or example when useful.

6. MEETING NOTES
Send notes within a few hours:
• Decisions made.
• Actions with owner and deadline.
• Open questions.
• Date of next check-in.
This prevents "I thought you were doing it" problems.

7. DIFFICULT CONVERSATIONS
• Start with the shared goal, not the accusation.
• Describe the observed behaviour and impact.
• Ask for the other person's perspective.
• Agree on a specific next step and follow-up date.
• Keep it private, factual, and respectful.

8. WRITING QUALITY CHECKLIST
• One main idea per paragraph.
• Put the request near the top.
• Use bullet points for lists.
• Remove filler and repeated words.
• Check names, dates, links, and attachments before sending.
• If the message is emotional, wait and reread it before sending.

WEEKLY PRACTICE
• Rewrite one long message into a three-line update.
• Record a one-minute standup and review your clarity.
• Ask a mentor for feedback on one email or review comment.
• Summarise a meeting into decisions and actions.`,
    targetDomain: 'Professional Skills',
  },
  {
    title: 'Professional Soft Skills: Ownership, Collaboration, and Feedback',
    category: 'Soft Skills',
    summary:
      'How to demonstrate ownership, reliability, teamwork, time management, and coachability during an internship.',
    content: `Soft skills are observable behaviours, not personality labels. Managers evaluate whether you can be trusted with work, communicate risk, and improve with feedback.

1. OWNERSHIP
• Understand the outcome, not just the assigned steps.
• Ask what "done" means before starting.
• Surface risks early instead of hiding them until the deadline.
• Fix small problems you encounter, or report them clearly if they are out of scope.
• Follow through on commitments and close the loop.

2. RELIABILITY
• Confirm deadlines and dependencies in writing.
• Break work into small checkpoints.
• Send a progress update before someone has to ask.
• If you are blocked, propose an alternative or ask for a decision.
• Do not promise more than you can deliver to avoid an uncomfortable conversation.

3. COLLABORATION
• Share context, not just conclusions.
• Ask questions that move the work forward.
• Help teammates without taking over their task.
• Credit other people's contributions.
• Disagree with ideas while respecting the person.

4. COACHABILITY
• Treat feedback as information, not an attack.
• Ask for a specific example and a concrete next step.
• Apply the feedback and report what changed.
• Do not defend the same mistake twice.
• Ask for feedback before the final review, not only after a low score.

5. TIME MANAGEMENT
• Estimate in small units and add buffer for review.
• Identify the critical path and the riskiest task first.
• Protect focus time and batch shallow work.
• Use a simple board: To do, In progress, Review, Done.
• Review your plan at the end of each day and adjust the next.

6. PROFESSIONAL PRESENCE
• Join meetings on time and prepared.
• Keep your camera on for one-to-one and formal reviews when appropriate.
• Use professional language in written channels.
• Do not share confidential information or screenshots outside approved tools.
• Dress and behave appropriately for the setting.

7. HANDLING MISTAKES
• Own it quickly and factually.
• Explain the impact and what you have already done.
• Propose a fix and a prevention step.
• Inform the right person before the issue grows.
• Do not hide, blame, or over-apologise repeatedly.

8. SELF-ASSESSMENT QUESTIONS
• Did I make the next step obvious for the people I worked with?
• Did I communicate risk before it became a crisis?
• Did I leave the code, document, or process better than I found it?
• Did I ask for feedback and apply it?
• Would a teammate be comfortable working with me again?

WEEKLY PRACTICE
• Write one sentence each Friday on what you owned, improved, and learned.
• Ask one teammate for one specific improvement suggestion.
• Review a missed deadline or mistake and identify the earliest warning sign.
• Keep a "wins and evidence" file for performance reviews and future interviews.`,
    targetDomain: 'Professional Skills',
  },
  {
    title: 'The 12-Month Career Roadmap: From Intern to Employable Engineer',
    category: 'Career Roadmaps',
    summary:
      'A realistic quarter-by-quarter plan for building skills, projects, proof, and interview readiness without burning out.',
    content: `A career roadmap is a direction, not a rigid script. The goal is to build skill, evidence, and confidence in a sequence that compounds.

QUARTER 1 — FOUNDATION AND HABITS (MONTHS 0–3)
• Choose one primary track: frontend, backend, full stack, data, cloud, security, or design.
• Learn the fundamentals of one language and one framework deeply.
• Build two small projects with a README, tests, and a live deployment.
• Practise Git and a clean pull-request workflow on every project.
• Create or clean up your resume, LinkedIn, and GitHub profile.
• Establish a weekly learning routine: two focused sessions plus one review.

QUARTER 2 — DEPTH AND REAL WORK (MONTHS 3–6)
• Complete a larger project that solves a real problem for a real user.
• Add authentication, validation, error handling, and tests to at least one project.
• Learn how to read documentation and debug independently.
• Contribute to one open-source issue or a community project.
• Start practising interview questions twice a week.
• Ask a mentor or senior developer to review your code monthly.

QUARTER 3 — PROOF AND POSITIONING (MONTHS 6–9)
• Turn your best project into a portfolio case study: problem, decisions, architecture, results, lessons.
• Record a three-minute demo and write a concise technical article or post.
• Build a target list of 30 companies and roles that match your direction.
• Run mock interviews for technical, HR, and project deep-dives.
• Improve your weakest interview area with a focused four-week plan.
• Request referrals with a short, specific message.

QUARTER 4 — JOB SEARCH AND SPECIALISATION (MONTHS 9–12)
• Apply consistently with a tracker: company, role, source, date, status, next action.
• Aim for quality applications and referrals rather than mass applying.
• Practise two interviews per week once you start receiving calls.
• Evaluate offers on learning, team, compensation, location, and stability.
• Choose one specialisation to deepen after joining: performance, security, data, cloud, AI, or product engineering.
• Keep a learning log so you can show growth in future interviews.

SPECIALISATION PATHS
• Frontend: accessibility, design systems, performance, testing, state management.
• Backend: API design, databases, queues, caching, observability, distributed systems.
• Data: SQL, Python, statistics, visualisation, pipelines, experimentation.
• Cloud/DevOps: Linux, networking, containers, CI/CD, infrastructure as code, monitoring.
• Security: web fundamentals, threat modelling, secure coding, cloud identity, incident response.

THE WEEKLY LEARNING LOOP
1. Learn one concept from official documentation.
2. Apply it in a small project or exercise.
3. Explain it in your own words.
4. Get feedback or compare with a strong example.
5. Record the result in your portfolio or learning log.

METRICS THAT MATTER
• Projects completed and deployed, not tutorials watched.
• Commits and pull requests with meaningful review.
• Interview questions answered aloud, not just read.
• Applications sent with referrals and tailored resumes.
• Weak areas reduced month over month.

AVOID
• Switching tracks every few weeks.
• Collecting certificates without building anything.
• Waiting until you feel "ready" to apply.
• Comparing your month two with someone else's year five.
• Sacrificing sleep and health for a sprint that cannot last.`,
    externalUrl: 'https://roadmap.sh',
    targetDomain: 'Career Readiness',
  },
  {
    title: 'The Job Search Operating System: Applications, Referrals, and Follow-ups',
    category: 'Job Preparation',
    summary:
      'A repeatable weekly system for finding roles, requesting referrals, tailoring applications, tracking progress, and evaluating offers.',
    content: `Job searching is a process with inputs and feedback. A simple system prevents random application sprees and helps you improve week by week.

1. DEFINE YOUR TARGET
Write one sentence:
"I am targeting [role] in [domain] at [company type] where I can [value]."
Example: "I am targeting backend engineering roles in product companies where I can build reliable APIs and grow into distributed systems."
This filters your search and makes your resume and outreach consistent.

2. BUILD A TARGET LIST
• 10 companies where you have a referral or alumni connection.
• 10 companies with active entry-level roles matching your skills.
• 10 aspirational companies to follow and prepare for.
• Track company, role, location, source, contact, date, status, and next action in a spreadsheet or Notion board.

3. TAILOR BEFORE APPLYING
• Read the job description and highlight the top five requirements.
• Mirror the role title in your resume summary.
• Move the most relevant project above less relevant experience.
• Add one measurable outcome that matches the role.
• Write two or three sentences explaining why this company specifically.
• Check the application for broken links and missing fields.

4. REFERRAL MESSAGE TEMPLATE
"Hi [Name], I hope you are well. I am applying for the [Role] at [Company]. My background is [one line with a proof point]. If you are comfortable, would you be open to referring me or pointing me to the right person? I have attached my resume and the job link. Either way, thank you for your time."
Keep it short, specific, and easy to say yes to. Do not ask a stranger to "get me a job".

5. APPLICATION CADENCE
• Monday: identify and qualify 10 roles.
• Tuesday to Thursday: tailor and submit 5–8 strong applications.
• Friday: send referral requests, follow up on previous applications, and update the tracker.
• Weekend: one interview-practice session and one project improvement.
Quality beats volume. Twenty tailored applications with referrals are usually better than 200 generic ones.

6. FOLLOW-UP RULES
• Follow up 5–7 business days after applying if there is no confirmation.
• After an interview, send a thank-you note within 24 hours.
• If the stated timeline passes, send one polite follow-up.
• Do not message every day or across multiple channels.
• Keep every message short and reference the role and date.

7. INTERVIEW LOOP PREPARATION
• HR screen: motivation, communication, salary range, availability.
• Technical screen: fundamentals, code reading, problem solving.
• Project deep-dive: architecture, decisions, trade-offs, debugging.
• System or case round: structure, assumptions, constraints, communication.
• Manager round: ownership, collaboration, feedback, ambiguity.
Prepare one strong story for each area.

8. EVALUATING AN OFFER
Compare:
• Learning and mentorship.
• Team and manager quality.
• Compensation and benefits.
• Work location and flexibility.
• Role clarity and growth path.
• Company stability and culture.
Ask for the offer in writing and clarify probation, notice period, bond, and variable pay. It is acceptable to ask thoughtful questions before deciding.

9. WEEKLY REVIEW
• Applications sent and response rate.
• Interviews reached and stage.
• Weakest interview answer.
• Referrals requested and received.
• One action to improve next week.

REMEMBER
Rejection is usually about fit, timing, or volume, not your worth. Protect your routine, ask for feedback when possible, and keep improving the evidence you can control.`,
    targetDomain: 'Career Readiness',
  },
  {
    title: 'Mentorship Program Guide: Make Every Session Count',
    category: 'Mentorship Announcements',
    summary:
      'Programme expectations, a session agenda template, and practical ways to get useful guidance from your mentor.',
    content: `Mentorship works best when it is structured. Your mentor can open doors and shorten your learning curve, but you own the preparation and follow-through.

WHAT THE PROGRAMME OFFERS
• Regular check-ins with an assigned mentor.
• Guidance on technical direction, project quality, and career preparation.
• Feedback on assignments, portfolio, resume, and interview readiness.
• A professional point of contact for escalation and role-specific advice.
• Support, not a guarantee of employment or a shortcut around the assessment process.

WHAT WE EXPECT FROM YOU
• Attend scheduled sessions on time.
• Come with an agenda and specific questions.
• Share progress and blockers honestly.
• Apply agreed actions before the next session.
• Communicate early if you cannot attend.
• Keep the relationship professional and respect your mentor's time.

SESSION AGENDA TEMPLATE (30 MINUTES)
1. Wins (5 min): What did you complete since the last session?
2. Blockers (10 min): What is stuck? Bring the exact error, what you tried, and your hypothesis.
3. Deep dive (10 min): One technical or career topic you want feedback on.
4. Actions (5 min): Agree on the next one or two concrete steps and a deadline.
Send the agenda to your mentor at least 24 hours before the session.

GOOD QUESTIONS TO ASK
• Which part of my project would you improve first and why?
• What separates a strong intern from an average one on this team?
• Which skill should I deepen over the next month?
• How would you explain this architecture in an interview?
• What should I stop doing because it is not adding value?
• Can you review my resume for this specific role?
Avoid questions you could answer with a quick documentation search. Bring the search result and ask for judgement.

BETWEEN SESSIONS
• Send a short progress update every week.
• Share links to pull requests, demos, or documentation rather than pasting huge code blocks.
• When you ask for help, include context and evidence.
• Apply the feedback and report what changed.
• Keep a running list of questions for the next session.

IF THINGS GO WRONG
• If you are stuck for more than a day on a critical blocker, escalate with a clear summary.
• If a session needs to move, propose two alternative times.
• If feedback is unclear, ask for a specific example and a concrete next step.
• If the relationship is not working, raise it professionally with the programme coordinator.

HOW TO MEASURE PROGRESS
• Skills improved and evidence created.
• Projects completed and reviewed.
• Interview answers that became clearer.
• Actions completed from previous sessions.
• Confidence in explaining your work.

MENTORSHIP PRINCIPLES
• Be curious, prepared, and honest.
• Respect time and confidentiality.
• Ask for advice, then make your own decision.
• Give back by helping peers where you can.
• Say thank you and share results; mentors value seeing their guidance turn into progress.`,
    targetDomain: 'Career Readiness',
  },
];
