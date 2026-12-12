import type { CourseSeed } from './officialDomainCourses';

export const CLOUD_SECURITY_DESIGN_COURSES: CourseSeed[] = [
  {
    code: 'EDS-AZ-101',
    title: 'Cloud Computing on Microsoft Azure',
    category: 'Cloud Computing (Microsoft Azure)',
    level: 'Intermediate',
    estimatedHours: 44,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Cloud Computing (Microsoft Azure)', 'Microsoft Azure', 'Azure', 'Cloud Computing'],
    description:
      'Build real cloud solutions on Microsoft Azure covering Resource Groups, Entra ID (RBAC), Virtual Networks, App Service, Azure Functions, Azure Storage/Databases, Bicep IaC, and Azure Monitor.',
    objectives: [
      'Organize subscriptions, Resource Groups, Tags, and Azure RBAC roles cleanly',
      'Architect segmented Azure Virtual Networks (VNets), Subnets, NSGs, and Private Endpoints',
      'Deploy scalable web workloads on Azure App Service, Azure Functions, and Container Apps',
      'Manage Key Vault secrets with Managed Identities, Azure Monitor alerts, and cost budgets',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Azure Resource Governance, RBAC & VNet Topology Plan',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Design an Azure Landing Zone plan using Resource Groups, naming/tagging standards, RBAC roles, and VNet NSG rules.',
        instructions:
          '1. Define dev/prod Resource Group boundaries and mandatory cost tags.\n2. Map VNet subnet CIDR ranges and NSG port rules.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Clear RBAC least-privilege separation',
          'Non-overlapping VNet CIDR allocation',
          'Consistent resource naming & tagging',
        ],
      },
      {
        title: 'Task 2: Bicep / Azure CLI Web App + Key Vault Integration',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Author an Azure Bicep template deploying an App Service + Storage Account using Managed Identity + Key Vault.',
        instructions:
          '1. Enable System-Assigned Managed Identity on App Service.\n2. Grant Key Vault Secrets User role instead of embedding connection strings.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Clean Bicep parameters and outputs',
          'Zero hardcoded secrets using Managed Identity',
          'Valid az bicep build verification',
        ],
      },
      {
        title: 'Task 3: Production Azure Deployment & Cost/Alert Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver an automated Azure deployment workflow (GitHub Actions OIDC -> Azure) with Application Insights telemetry and budget alerts.',
        instructions:
          '1. Configure OIDC Federated Identity credentials cleanly.\n2. Document health probes, autoscale rules, and budget alert thresholds.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Passwordless OIDC deployment flow',
          'Configured telemetry & error alerts',
          'Clear operational runbook',
        ],
      },
    ],
    modules: [
      {
        title: 'Azure Core Hierarchy, Entra ID RBAC & Managed Identities',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Master Azure Subscriptions, Resource Groups, Tags, Least-Privilege RBAC, and passwordless Managed Identities.',
        outcomes: [
          'Organize environments cleanly under Resource Groups',
          'Eliminate static secrets using Microsoft Entra Managed Identities',
        ],
        lessons: [
          {
            title: 'Azure Resource Manager, Tags & Least-Privilege RBAC',
            summary:
              'Structure cloud resources cleanly by lifecycle and team ownership without over-granting Contributor/Owner access.',
            durationMinutes: 35,
            content: `1. Azure Governance Hierarchy
Management Groups -> Subscriptions -> Resource Groups -> Resources. Group resources sharing one lifecycle (e.g. rg-elite-prod-bom) into one Resource Group so cleanup and cost tracking remain clean.

2. Least-Privilege RBAC
Never hand out Subscription Owner broadly. Grant Reader at group scope and narrow operational roles (Website Contributor, Storage Blob Data Reader) strictly where required.`,
            resources: [
              { label: 'Microsoft Learn: Azure Fundamentals', url: 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/', type: 'Link' },
            ],
            quiz: {
              title: 'Azure Governance Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the best criterion for placing two Azure resources into the same Resource Group?',
                  options: [
                    'They share a common deployment lifecycle, permissions boundary, and management team',
                    'They happen to start with the same alphabet letter',
                    'Every global user must access both identically',
                    'Azure allows only 1 Resource Group per company',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Shared lifecycles let teams deploy, tag, audit, and decommission whole environments cleanly.',
                },
              ],
            },
          },
          {
            title: 'Microsoft Entra Managed Identities & Azure Key Vault',
            summary:
              'Let Azure App Service authenticate with Key Vault and Storage without storing client secrets.',
            durationMinutes: 35,
            content: `1. Zero-Secret Azure Architecture
Instead of pasting a Key Vault secret or Storage account key into App Settings, turn on System-Assigned Managed Identity on your App Service / Function, and assign "Key Vault Secrets User" RBAC role on the Vault.`,
            resources: [
              { label: 'Azure Managed Identities Overview', url: 'https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview', type: 'Link' },
            ],
            quiz: {
              title: 'Azure Identity & Vault Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What problem does an Azure Managed Identity solve for an App Service accessing Azure Key Vault?',
                  options: [
                    'Eliminates storing static client secrets or passwords by issuing automatic Entra ID tokens',
                    'Disables HTTPS encryption',
                    'Converts SQL tables into Excel sheets',
                    'Bypasses RBAC entirely',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Managed Identities provide passwordless authentication across Azure services.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Azure Networking: VNets, Subnets, NSGs & Private Endpoints',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Segment Azure workloads securely with Virtual Networks, Network Security Groups, and Private Link.',
        outcomes: [
          'Plan non-overlapping VNet CIDR subnets cleanly',
          'Isolate databases via Private Endpoints',
        ],
        lessons: [
          {
            title: 'Virtual Networks (VNets), CIDR Planning & NSG Rules',
            summary:
              'Isolate public ingress tiers from private application and data subnets cleanly.',
            durationMinutes: 35,
            content: `1. Network Segmentation on Azure
Create distinct subnets inside a VNet (e.g., snet-app 10.10.1.0/24, snet-data 10.10.2.0/24) and attach Network Security Groups (NSGs) allowing strictly required ports between explicit subnets, blocking public SSH/RDP (22/3389) from 0.0.0.0/0.`,
            resources: [
              { label: 'Azure Virtual Network Concepts', url: 'https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview', type: 'Link' },
            ],
            quiz: {
              title: 'Azure Networking Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must VNet CIDR ranges NOT overlap across connected dev, prod, or on-prem peered networks?',
                  options: [
                    'Overlapping IP address spaces cause ambiguous routing failures during VNet peering or VPN traffic forwarding',
                    'Azure restricts VNets to /32 only',
                    'NSGs block non-overlapping IPs',
                    'CIDR overlap speeds up DNS queries',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Every peered network requires distinct IP CIDR blocks so routers know uniquely where packets go.',
                },
              ],
            },
          },
          {
            title: 'Private Endpoints & Azure Front Door / Load Balancing',
            summary:
              'Keep PaaS storage and databases off the public internet via Private Link.',
            durationMinutes: 30,
            content: `1. Private Link Over Public Firewalls
An Azure Private Endpoint assigns a private VNet IP to PaaS services like Azure Storage, SQL, or Key Vault so traffic stays entirely inside the Microsoft private backbone with public network access toggled OFF.`,
            resources: [
              { label: 'What Is Azure Private Endpoint?', url: 'https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-overview', type: 'Link' },
            ],
            quiz: {
              title: 'Private Link Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What does enabling an Azure Private Endpoint for Azure SQL or Storage achieve?',
                  options: [
                    'Gives the PaaS service a private IP inside your VNet so traffic never traverses the public internet',
                    'Makes the database anonymous public read-only',
                    'Disables TLS encryption',
                    'Deletes backup snapshots',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Private Endpoints lock down PaaS endpoints strictly to internal VNet traffic.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Azure Compute & Data Services: App Service, Functions & Storage',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Pick optimal Azure PaaS services and build scalable event-driven backends with lifecycle storage rules.',
        outcomes: [
          'Choose App Service vs Functions vs Container Apps appropriately',
          'Configure Blob Storage redundancy and lifecycle rules',
        ],
        lessons: [
          {
            title: 'App Service, Azure Functions & Container Apps Decision Guide',
            summary:
              'Pick the right Azure compute host based on traffic pattern, runtime control, and cold starts.',
            durationMinutes: 35,
            content: `1. Matching Service to Workload
- Azure App Service: Fast managed PaaS for continuously running Node/Python/.NET web APIs with deployment slots.
- Azure Functions: Serverless event/timer/queue handlers billed per execution.
- Azure Container Apps: Serverless Kubernetes-backed hosting for microservices and polyglot Docker containers.`,
            resources: [
              { label: 'Azure Compute Decision Tree', url: 'https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/compute-decision-tree', type: 'Link' },
            ],
            quiz: {
              title: 'Azure Compute Choice Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What feature in Azure App Service lets you warm up a new deployment and verify health before instant traffic cutover?',
                  options: ['Deployment Slots (Staging -> Swap)', 'Deleting Resource Groups', 'Public FTP root', 'Manual DNS TTL=0'],
                  correctOptionIndex: 0,
                  explanation: 'Deployment Slots allow staging verification and zero-downtime VIP swaps with instant swap-back rollback.',
                },
              ],
            },
          },
          {
            title: 'Azure Blob Storage Tiers, Redundancy (LRS/ZRS/GRS) & Lifecycle',
            summary:
              'Balance durability requirements against monthly cloud storage cost.',
            durationMinutes: 30,
            content: `1. Choosing Redundancy & Tiers
- LRS copies 3x inside one datacenter; ZRS replicates across 3 Availability Zones; GRS copies asynchronously to a paired secondary region.
- Use Lifecycle Management rules to move blobs untouched for 30+ days from Hot -> Cool -> Archive automatically.`,
            resources: [
              { label: 'Azure Storage Redundancy Guide', url: 'https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy', type: 'Link' },
            ],
            quiz: {
              title: 'Azure Storage Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which redundancy option protects Azure Storage data synchronously against an entire datacenter zone failure within the primary region?',
                  options: ['Locally Redundant Storage (LRS)', 'Zone-Redundant Storage (ZRS)', 'Hot Tier only', 'Unencrypted Cache'],
                  correctOptionIndex: 1,
                  explanation: 'ZRS distributes replicas synchronously across three physical Availability Zones.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Azure Bicep IaC, Observability & FinOps Cost Governance',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Automate reproducible Azure deployments with Bicep + OIDC, instrument Application Insights, and enforce budgets.',
        outcomes: [
          'Author clean parameterized Bicep modules',
          'Set up Azure Monitor alerts and monthly cost budget thresholds',
        ],
        lessons: [
          {
            title: 'Infrastructure as Code with Azure Bicep & GitHub OIDC',
            summary:
              'Provision repeatable Azure environments natively without legacy verbose ARM JSON.',
            durationMinutes: 35,
            content: `1. Clean Declarative Bicep
Bicep compiles cleanly to ARM JSON with crisp type safety, IntelliSense, and concise syntax. Authenticate GitHub Actions via Federated OIDC credentials instead of storing long-lived service principal secrets.`,
            resources: [
              { label: 'Microsoft Learn: Bicep Documentation', url: 'https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview', type: 'Link' },
            ],
            quiz: {
              title: 'Azure Bicep & OIDC Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why does Azure Bicep deployment via GitHub Actions prefer Federated OIDC over static JSON credentials?',
                  options: [
                    'Eliminates long-lived secret keys in GitHub Secrets by exchanging short-lived signed OIDC tokens per run',
                    'Disables resource RBAC checks',
                    'Forces manual portal clicks on every deploy',
                    'Bypasses Resource Groups',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Federated Identity removes static secret rotation risk across CI workflows.',
                },
              ],
            },
          },
          {
            title: 'Azure Monitor, Application Insights & Cost Budgets',
            summary:
              'Catch 5xx spikes early and prevent surprise cloud invoices with automated budget alerts.',
            durationMinutes: 30,
            content: `1. Telemetry & FinOps Discipline
Connect Application Insights for end-to-end distributed traces, dependency timing (SQL/Mongo latency), and exception grouping. Create Azure Budgets triggering automated email alerts at 50%, 80%, and 100% of monthly spend caps.`,
            resources: [
              { label: 'Azure Monitor Overview', url: 'https://learn.microsoft.com/en-us/azure/azure-monitor/overview', type: 'Link' },
            ],
            quiz: {
              title: 'Azure Operations & FinOps Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which Azure capability notifies engineers proactively before monthly cloud spend crosses planned credit limits?',
                  options: ['Azure Cost Management Budgets & Action Alerts', 'DNS MX Records', 'CORS Pre-Flight', 'Blob Hot Tier'],
                  correctOptionIndex: 0,
                  explanation: 'Budget threshold alerts warn teams early so runaway test resources get caught fast.',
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
    estimatedHours: 44,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['DevOps & CI/CD', 'DevOps', 'CI/CD', 'Site Reliability Engineering'],
    description:
      'Automate software delivery pipelines with Git workflows, GitHub Actions CI/CD, multi-stage Docker containers, Nginx reverse proxies, Infrastructure as Code, and SRE observability.',
    objectives: [
      'Implement trunk-based / PR workflows, semantic versioning, and automated release gates',
      'Author multi-stage CI/CD pipelines for lint, test, security scan, container build, and deploy',
      'Configure Nginx reverse proxies, TLS termination, and zero-downtime release rollbacks',
      'Instrument Golden Signals monitoring, structured logs, and incident post-mortems',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Multi-Job GitHub Actions CI Quality Gate',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Create a CI workflow running dependency caching, TypeScript/lint checks, automated tests, and dependency vulnerability audits on every PR.',
        instructions:
          '1. Configure matrix or parallel jobs cleanly.\n2. Fail fast on lint or test regressions.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Cached dependency installs',
          'Mandatory lint & test gates',
          'Clean workflow YAML',
        ],
      },
      {
        title: 'Task 2: Dockerized App + Nginx Reverse Proxy Stack',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Configure Nginx to terminate TLS / route /api traffic cleanly to containerized backend services with healthchecks.',
        instructions:
          '1. Forward X-Forwarded-For / Host headers accurately.\n2. Configure container healthchecks and restart policies.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Accurate proxy path routing',
          'Zero exposed internal DB ports',
          'Working health probes',
        ],
      },
      {
        title: 'Task 3: Full Automated CD Pipeline & Rollback Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver an automated Continuous Deployment pipeline with staging smoke tests, production promotion, and documented rollback workflow.',
        instructions:
          '1. Tag immutable build artifacts by commit SHA.\n2. Automate post-deploy /api/health smoke check verification.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Immutable SHA-tagged releases',
          'Automated health smoke check',
          'Tested rollback procedure',
        ],
      },
    ],
    modules: [
      {
        title: 'Git Workflows & Continuous Integration Pipelines',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Automate build, lint, test, and security gates cleanly on every Pull Request.',
        outcomes: [
          'Keep main branch green continuously via fast PR gates',
          'Speed up CI runs cleanly with lockfile dependency caching',
        ],
        lessons: [
          {
            title: 'Trunk-Based Development, Small PRs & Semantic Releases',
            summary:
              'Ship small, reviewable changes continuously without painful week-long merge conflicts.',
            durationMinutes: 30,
            content: `1. Why Small Frequent PRs Win
Long-lived feature branches cause massive merge conflicts and scary big-bang releases. Merge small tested increments frequently behind feature flags when needed, using clear commit messages and deterministic npm ci / pip installs.`,
            resources: [
              { label: 'Trunk-Based Development Guide', url: 'https://trunkbaseddevelopment.com/', type: 'Link' },
            ],
            quiz: {
              title: 'Git Workflow Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should CI workflows run "npm ci" instead of "npm install"?',
                  options: [
                    'npm ci installs exact locked versions from package-lock.json cleanly and fails if lockfiles drift',
                    'npm ci upgrades every dependency randomly to unstable beta tags',
                    'npm ci deletes TypeScript',
                    'npm ci skips node_modules entirely',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'npm ci enforces deterministic, repeatable CI builds matching locked dependency trees.',
                },
              ],
            },
          },
          {
            title: 'GitHub Actions Workflows, Secrets Security & Caching',
            summary:
              'Design modular CI jobs that fail fast and protect secret tokens.',
            durationMinutes: 35,
            content: `1. Securing CI Pipelines
Pin third-party GitHub Actions to major tags or commit SHAs, minimize GITHUB_TOKEN permissions (permissions: contents: read), never echo secrets in logs, and separate PR verification from protected production deploy environments.`,
            resources: [
              { label: 'GitHub Actions Security Hardening', url: 'https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions', type: 'Link' },
            ],
            quiz: {
              title: 'CI Security Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why restrict GITHUB_TOKEN to "contents: read" on standard PR build/test jobs?',
                  options: [
                    'Limits workflow blast radius if a dependency or script misbehaves during untrusted PR execution',
                    'Makes Git push faster',
                    'Allows anonymous pushes to main',
                    'Disables test assertions',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Least-privilege CI tokens reduce supply-chain tampering risk.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Containers, Reverse Proxies & Service Networking',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Package apps into hardened Docker images and route production HTTP traffic safely through Nginx.',
        outcomes: [
          'Build slim non-root multi-stage container images',
          'Configure Nginx upstream routing, compression, and security headers',
        ],
        lessons: [
          {
            title: 'Multi-Stage Dockerfiles, Non-Root Users & .dockerignore',
            summary:
              'Keep runtime images small, fast to deploy, and free of build-time secrets or dev tools.',
            durationMinutes: 35,
            content: `1. Hardened Container Checklist
- Exclude node_modules, .git, and .env files in .dockerignore.
- Build TypeScript/Vite assets in a builder stage, copy only dist/ into a slim alpine/distroless runtime stage.
- Run with non-root USER node and attach a HEALTHCHECK.`,
            resources: [
              { label: 'Docker Multi-Stage Builds Docs', url: 'https://docs.docker.com/build/building/multi-stage/', type: 'Link' },
            ],
            quiz: {
              title: 'Container Hardening Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why include ".env" and ".git" inside ".dockerignore"?',
                  options: [
                    'Prevents accidentally copying local secrets and gigabytes of Git history into Docker build contexts and images',
                    'Forces Docker to delete your repository',
                    'Makes containers run as root',
                    'Disables port binding',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Clean .dockerignore speeds up builds and prevents secret leakage inside image layers.',
                },
              ],
            },
          },
          {
            title: 'Reverse Proxies with Nginx: Routing, Headers & TLS',
            summary:
              'Route /api and SPA traffic cleanly behind Nginx while preserving client IP headers.',
            durationMinutes: 35,
            content: `1. Reverse Proxy Essentials
Configure Nginx upstream proxy_pass cleanly with proxy_set_header Host $host and X-Forwarded-Proto $scheme so Express trusts proxy IPs accurately (app.set("trust proxy", 1)) for rate limiting and HTTPS checks.`,
            resources: [
              { label: 'Nginx Reverse Proxy Guide', url: 'https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/', type: 'Link' },
            ],
            quiz: {
              title: 'Reverse Proxy Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What goes wrong in Express rate-limiting behind Nginx if "trust proxy" is left disabled?',
                  options: [
                    'Every visitor appears to share Nginx’s localhost IP, causing legitimate users to be rate-limited together',
                    'TLS certificates expire every hour',
                    'Nginx refuses HTML responses',
                    'MongoDB drops connections',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Trusting the reverse proxy lets Express read the real client IP from X-Forwarded-For.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Continuous Delivery, Immutable Artifacts & Rollbacks',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Deploy safely with immutable SHA artifacts, smoke tests, and instant rollback capability.',
        outcomes: [
          'Eliminate staging-to-production build drift',
          'Execute safe Blue-Green / Canary promotions',
        ],
        lessons: [
          {
            title: 'Immutable Artifacts, Blue-Green & Zero-Downtime Rollbacks',
            summary:
              'Build once, promote across environments cleanly, and roll back in seconds if health degrades.',
            durationMinutes: 35,
            content: `1. Build Once, Promote Everywhere
Never rebuild code separately for staging vs production. Tag immutable artifacts with the Git commit SHA, run automated /api/health + critical flow smoke checks on preview/staging, and switch production routing cleanly.`,
            resources: [
              { label: 'Continuous Delivery Principles', url: 'https://continuousdelivery.com/', type: 'Link' },
            ],
            quiz: {
              title: 'Release Strategy Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should teams promote the exact SHA-tagged build artifact from staging to production rather than rebuilding from scratch?',
                  options: [
                    'Guarantees the exact code and dependencies verified in staging are what runs in production',
                    'Doubles deployment latency intentionally',
                    'Removes environment variables',
                    'Disables Git commit history',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Immutable build-once artifacts eliminate dependency drift between environments.',
                },
              ],
            },
          },
          {
            title: 'Secrets Management & Environment Promotion Discipline',
            summary:
              'Keep staging and production databases, JWT keys, and credentials completely isolated.',
            durationMinutes: 30,
            content: `1. Environment Isolation Rules
Never share a single JWT_SECRET or MongoDB URI across dev, staging, and production! Inject per-environment Config Vars cleanly via your host platform and rotate compromised secrets immediately.`,
            resources: [
              { label: '12-Factor App: Config', url: 'https://12factor.net/config', type: 'Link' },
            ],
            quiz: {
              title: 'Config & Secrets Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must staging and production environments use separate JWT_SECRET and database credentials?',
                  options: [
                    'Prevents staging tokens or test scripts from tampering with live production data and accounts',
                    'Because production databases only accept uppercase passwords',
                    'Staging disables JSON',
                    'To use identical cookies intentionally',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Strict credential separation prevents cross-environment privilege abuse or accidental test wipes.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Observability, Alerting & Blameless Post-Mortems',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Instrument Four Golden Signals, structured JSON logging, and calm engineering incident response.',
        outcomes: [
          'Distinguish high-signal actionable alerts from noisy paging fatigue',
          'Conduct effective root-cause post-mortems',
        ],
        lessons: [
          {
            title: 'Structured Logs, Traces & The Four Golden Signals',
            summary:
              'Spot p95 latency spikes and 5xx bursts in minutes rather than hunting unstructured text logs.',
            durationMinutes: 35,
            content: `1. Actionable Telemetry
Emit structured JSON logs with timestamp, requestId, route, statusCode, and latencyMs (never logging passwords or tokens!). Track Latency, Traffic, Errors, and Saturation (CPU/Memory/DB connections).`,
            resources: [
              { label: 'Google SRE Book: Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/', type: 'Link' },
            ],
            quiz: {
              title: 'Observability Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which four metrics form the SRE "Four Golden Signals"?',
                  options: [
                    'HTML, CSS, JS, SQL',
                    'Latency, Traffic, Errors, and Saturation',
                    'CPU Clock, RAM Speed, Fan RPM, Disk Model',
                    'Commits, Stars, Forks, Issues',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Latency, Traffic, Errors, and Saturation give complete visibility into user experience and capacity.',
                },
              ],
            },
          },
          {
            title: 'Incident Triage, Runbooks & Blameless Post-Mortems',
            summary:
              'Restore user service first, then eliminate systemic root causes without blaming individuals.',
            durationMinutes: 25,
            content: `1. Restore First, Root-Cause Second
During live incidents: mitigate user impact quickly (roll back deploy, toggle kill switch, scale pool), verify recovery via /api/health and error rates, and write a blameless post-mortem identifying concrete guardrails (tests, alerts, limits) so the class of bug cannot recur.`,
            resources: [
              { label: 'Google SRE: Postmortem Culture', url: 'https://sre.google/sre-book/postmortem-culture/', type: 'Link' },
            ],
            quiz: {
              title: 'Incident Response Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the primary goal of a blameless post-mortem after a production outage?',
                  options: [
                    'Identifying systemic safeguards (tests, canary checks, circuit breakers) to prevent recurrence instead of punishing individuals',
                    'Hiding outage timelines from leadership',
                    'Deleting monitoring alerts',
                    'Removing staging environments',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Blameless reviews encourage honest diagnosis and stronger automated engineering defenses.',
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
    estimatedHours: 40,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Software Testing & Automation', 'Software Testing', 'QA', 'Automation Testing'],
    description:
      'Master QA engineering from test planning, boundary-value analysis, and API contract testing to Playwright E2E browser automation, accessibility audits, and CI test pipelines.',
    objectives: [
      'Author structured test plans, reproducible defect reports, equivalence partitions, and boundary tests',
      'Automate API functional, schema, and RBAC security regression suites',
      'Build reliable, non-flaky end-to-end UI automation suites with Playwright using Page Object Model',
      'Integrate automated smoke, mobile-viewport, and regression suites into CI pipelines',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Test Strategy, Bug Matrix & Boundary Case Suite',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Produce a structured QA test plan covering happy paths, negative validations, and role permissions with reproducible defect reports.',
        instructions:
          '1. Apply Equivalence Partitioning & Boundary Value Analysis.\n2. Document exact reproduction steps, expected vs actual, and severity.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Comprehensive negative and edge cases',
          'Clear reproducible defect reports',
          'Traceable coverage checklist',
        ],
      },
      {
        title: 'Task 2: Automated API Regression & Auth Boundary Suite',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Write automated API tests verifying HTTP status codes, schema payloads, 401/403 security guards, and edge inputs.',
        instructions:
          '1. Cover login, invalid passwords, unauthorized student access, and CRUD persistence.\n2. Assert exact status codes and response fields.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Zero brittle assertions',
          'Clear negative security tests',
          'Deterministic test isolation',
        ],
      },
      {
        title: 'Task 3: Playwright E2E Automation Capstone (POM + CI)',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Build an automated browser test suite using Playwright Page Objects running across desktop & mobile viewports in CI.',
        instructions:
          '1. Use resilient role/label locators (getByRole, getByLabel) instead of fragile CSS classes.\n2. Eliminate arbitrary sleep() calls.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Zero arbitrary sleep timers',
          'Clean Page Object abstraction',
          'Passing CI HTML/trace report',
        ],
      },
    ],
    modules: [
      {
        title: 'QA Foundations, Test Design & Defect Reporting',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Design high-yield test cases using Equivalence Partitioning, Boundary Values, and Decision Tables.',
        outcomes: [
          'Catch subtle off-by-one boundary defects early',
          'Write crisp reproducible defect reports developers fix fast',
        ],
        lessons: [
          {
            title: 'Equivalence Partitioning & Boundary Value Analysis',
            summary:
              'Achieve thorough bug detection without writing 1,000 redundant manual test cases.',
            durationMinutes: 35,
            content: `1. Smart Test Case Selection
If an input field requires passwords 8–100 chars or marks 0–100, test the exact boundaries (-1, 0, 1, 99, 100, 101; 7 chars, 8 chars) plus empty/special characters. Bugs cluster disproportionately at edges.`,
            resources: [
              { label: 'ISTQB Foundation Test Techniques Summary', url: 'https://www.guru99.com/equivalence-partitioning-boundary-value-analysis.html', type: 'Link' },
            ],
            quiz: {
              title: 'Test Design Techniques Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'For a quiz score input accepting integers 0 to 100 inclusive, which set best applies Boundary Value Analysis?',
                  options: [
                    '-1, 0, 1, 99, 100, 101',
                    '25, 50, 75 only',
                    'Only 50',
                    '1000, 2000',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Testing immediately below, on, and inside min/max boundaries catches < vs <= off-by-one defects.',
                },
              ],
            },
          },
          {
            title: 'Writing Actionable Bug Reports & Exploratory Testing',
            summary:
              'Provide exact preconditions, console/network errors, and minimal repro steps so bugs never bounce back.',
            durationMinutes: 30,
            content: `1. Anatomy of a High-Signal Defect Report
Include: Summary, Environment/URL, Preconditions (User role), Exact Step-by-Step Repro, Expected Result vs Actual Result, HTTP Status / Console log / Screenshot, and Severity vs Priority.`,
            resources: [
              { label: 'Mozilla Bug Writing Guidelines', url: 'https://bugzilla.mozilla.org/page.cgi?id=bug-writing.html', type: 'Link' },
            ],
            quiz: {
              title: 'Bug Reporting Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What turns an ambiguous "Login broken" ticket into an actionable defect report?',
                  options: [
                    'Exact user role/input, numbered repro steps, expected vs actual HTTP status/UI message, and browser console/network trace',
                    'Marking every minor typo as Critical P0',
                    'Reporting without checking URL or environment',
                    'Attaching a cropped blurry photo without text',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Minimal deterministic reproduction allows engineers to diagnose and fix issues immediately.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'API Testing, Contract Checks & Security Verification',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Verify REST APIs thoroughly for status codes, schema guarantees, negative inputs, and 401/403 security.',
        outcomes: [
          'Test API authentication, authorization, and data isolation directly',
          'Validate error codes alongside happy-path payloads',
        ],
        lessons: [
          {
            title: 'Testing Status Codes, Schemas & Negative API Paths',
            summary:
              'Never stop after checking 200 OK — verify invalid payloads return 400 and missing IDs return 404.',
            durationMinutes: 35,
            content: `1. Complete API Test Matrix
For every REST endpoint verify: Happy path (200/201), Invalid/missing required fields (400), Unauthenticated request (401), Forbidden cross-role or cross-student access (403), Non-existent ID (404), and Duplicate constraint violation (409).`,
            resources: [
              { label: 'Supertest API Testing Guide', url: 'https://github.com/ladjs/supertest', type: 'Link' },
            ],
            quiz: {
              title: 'API QA Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must QA verify that Student A receives 403 Forbidden when requesting Student B’s Offer Letter endpoint?',
                  options: [
                    'UI hiding does not prevent direct API access; backend authorization tests verify real tenant data isolation',
                    'Students need 403 errors on their own profile',
                    'It improves CSS animations',
                    'HTTP forbids 200 OK on PDFs',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Automated RBAC/IDOR checks catch authorization regressions before deployment.',
                },
              ],
            },
          },
          {
            title: 'Test Data Isolation, Fixtures & Deterministic Cleanup',
            summary:
              'Keep test suites repeatable across parallel runs without depending on brittle hardcoded database rows.',
            durationMinutes: 30,
            content: `1. Self-Contained Tests
Each test suite should provision its own test fixtures against an isolated test DB, avoid depending on side effects from unrelated manual records, and leave no stale orphan state behind.`,
            resources: [
              { label: 'Martin Fowler: Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html', type: 'Link' },
            ],
            quiz: {
              title: 'Test Pyramid & Isolation Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What does the Test Pyramid recommend regarding the balance of Unit, API/Integration, and full Browser E2E tests?',
                  options: [
                    'Many fast unit/API tests covering business & edge logic, paired with focused high-value E2E browser journeys',
                    '100% slow UI tests and zero API/unit tests',
                    'Zero automated tests',
                    'Running E2E tests directly against live customer data blindly',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'API and unit tests isolate faults rapidly; targeted E2E tests confirm real browser integration.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Browser E2E Automation with Playwright',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Write reliable, non-flaky browser tests with user-facing locators, auto-waiting assertions, and Page Objects.',
        outcomes: [
          'Eliminate flaky sleep() timers completely',
          'Structure maintainable Page Object Model helpers',
        ],
        lessons: [
          {
            title: 'Non-Flaky E2E Tests: Role Locators & Web-First Assertions',
            summary:
              'Replace brittle XPath/sleep hacks with semantic locators and deterministic waiting.',
            durationMinutes: 40,
            content: `1. Why UI Tests Flake (And How Playwright Fixes It)
Arbitrary page.waitForTimeout(3000) either wastes time or flakes under CI CPU load. Use getByRole, getByLabel, getByPlaceholder combined with web-first assertions like await expect(page.getByText('Course created')).toBeVisible() which retry cleanly until ready.`,
            resources: [
              { label: 'Playwright Best Practices', url: 'https://playwright.dev/docs/best-practices', type: 'Link' },
            ],
            quiz: {
              title: 'Playwright Best Practices Quiz',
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
                  explanation: 'Semantic locators also check accessibility while surviving cosmetic UI refactors.',
                },
              ],
            },
          },
          {
            title: 'Page Object Model (POM) & Multi-Viewport Responsive Checks',
            summary:
              'Keep E2E specs readable and verify mobile drawer & form layouts automatically.',
            durationMinutes: 35,
            content: `1. Clean Page Objects
Encapsulate repeated login/navigation selectors in clean helper classes so if a button label evolves, you update one method rather than 15 test files. Configure Playwright projects for both Desktop Chrome (1280x800) and Mobile Safari/Chrome (390x844).`,
            resources: [
              { label: 'Playwright Page Object Models Docs', url: 'https://playwright.dev/docs/pom', type: 'Link' },
            ],
            quiz: {
              title: 'POM & Mobile Testing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the main benefit of testing responsive portals across 390px and 1280px viewports in Playwright?',
                  options: [
                    'Catches hidden off-screen buttons, broken mobile sidebars, and horizontal overflow before real mobile users hit them',
                    'Deletes desktop CSS files',
                    'Disables authentication tokens',
                    'Doubles server RAM usage',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Mobile viewport emulation verifies touch navigation and responsive stacking automatically.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Accessibility QA, Performance Smoke & CI Reporting',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Automate accessibility checks, trace debugging, and PR quality gates cleanly in CI.',
        outcomes: [
          'Inspect Playwright traces/videos on CI failure',
          'Audit keyboard navigation and contrast alongside functional E2E tests',
        ],
        lessons: [
          {
            title: 'CI Trace Artifacts, Flake Elimination & Accessibility Audits',
            summary:
              'Debug failing CI runs effortlessly using Playwright trace viewers and axe-core checks.',
            durationMinutes: 30,
            content: `1. Fast Debugging Without Guessing
Configure trace: "on-first-retry" and screenshot: "only-on-failure" in playwright.config.ts so any CI failure saves full DOM snapshots, network payloads, and console logs cleanly as downloadable artifacts.`,
            resources: [
              { label: 'Playwright Trace Viewer Guide', url: 'https://playwright.dev/docs/trace-viewer', type: 'Link' },
            ],
            quiz: {
              title: 'CI QA Engineering Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'How should flaky automated E2E tests be handled rather than blindly adding retries everywhere?',
                  options: [
                    'Diagnose root race conditions (e.g., waiting for network/state transitions cleanly) using trace logs and deterministic fixtures',
                    'Delete assertions until the test passes',
                    'Disable CI on main branch',
                    'Add 30-second sleep calls after every click',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Fixing async waits and shared test data eliminates root instability.',
                },
              ],
            },
          },
          {
            title: 'Release Sign-Off Checklists & Smoke Suites',
            summary:
              'Verify live deployments rapidly after release with minimal read/smoke verification.',
            durationMinutes: 25,
            content: `1. Post-Deploy Smoke Checks
Run fast non-destructive verification after every production deploy: /api/health returns 200 OK with database connected, login succeeds, critical pages render without console errors, and certificate verification resolves cleanly.`,
            resources: [
              { label: 'Atlassian: Software Testing Best Practices', url: 'https://www.atlassian.com/continuous-delivery/software-testing', type: 'Link' },
            ],
            quiz: {
              title: 'Release QA Sign-Off Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What defines a post-deployment smoke test suite?',
                  options: [
                    'A fast, minimal check confirming core critical paths (health, auth, primary render) work on the newly deployed live environment',
                    'A 4-hour exhaustive stress test deleting production tables',
                    'Checking code formatting offline only',
                    'Manual guesswork without opening logs',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Smoke tests catch packaging, env-var, or routing mistakes immediately upon rollout.',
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
    estimatedHours: 40,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['UI/UX Design', 'UI/UX', 'Product Design', 'Figma'],
    description:
      'Design intuitive, high-craft digital products covering user research, information architecture, wireframing, Figma auto-layout design systems, WCAG contrast accessibility, and developer handoff.',
    objectives: [
      'Conduct structured user interviews, task flows, and information architecture mapping',
      'Create low-fidelity wireframes and realistic interactive clickable prototypes in Figma',
      'Build scalable Design Systems with tokens, typography scale, 8pt spacing, and Figma Variants',
      'Ensure WCAG AA contrast compliance, edge-case state design, and clean developer handoff',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: User Research Brief, Personas & Low-Fi Wireframes',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Map user journeys, friction points, and clean low-fidelity wireframes for a SaaS onboarding & dashboard flow.',
        instructions:
          '1. Define primary user jobs-to-be-done.\n2. Sketch clear information hierarchy before applying colors/decorations.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Clear navigation hierarchy',
          'Elimination of redundant steps',
          'Desktop + mobile wireframes',
        ],
      },
      {
        title: 'Task 2: Scalable Figma Component Library & Design Tokens',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Build an Auto-Layout Figma design system featuring typography scale, semantic color variables, buttons, inputs, and states.',
        instructions:
          '1. Include Default, Hover, Focus, Disabled, and Error component variants.\n2. Verify WCAG AA >=4.5:1 text contrast ratios.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Consistent Auto-Layout responsiveness',
          'Documented color & spacing tokens',
          'Verified contrast accessibility',
        ],
      },
      {
        title: 'Task 3: High-Fidelity Interactive Prototype & Handoff Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver an end-to-end clickable Figma prototype validated with >=3 usability test notes and clean developer specs.',
        instructions:
          '1. Prototype realistic empty, loading, error, and success screens.\n2. Summarize usability findings and design iterations.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Polished visual hierarchy & spacing',
          'Real edge-case states designed',
          'Clear developer handoff annotations',
        ],
      },
    ],
    modules: [
      {
        title: 'UX Research, Information Architecture & Wireframing',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Understand user needs before pushing pixels and organize complex portals effortlessly.',
        outcomes: [
          'Synthesize user friction cleanly into task flows',
          'Validate navigation structure rapidly using low-fidelity wireframes',
        ],
        lessons: [
          {
            title: 'Jobs-To-Be-Done, User Flows & Information Architecture',
            summary:
              'Eliminate confusing menus by organizing features around real user tasks rather than backend database tables.',
            durationMinutes: 35,
            content: `1. Design Around Tasks, Not Org Charts
A student opening a portal wants 3 answers immediately: What should I learn next? Which assignments are due soon? Where is my Offer Letter / Certificate? Group navigation labels in plain user language.`,
            resources: [
              { label: 'Nielsen Norman Group: UX Basics', url: 'https://www.nngroup.com/articles/', type: 'Link' },
            ],
            quiz: {
              title: 'UX Architecture Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why start product design with user task flows and low-fidelity wireframes before choosing colors?',
                  options: [
                    'Validates navigation clarity and missing steps rapidly without getting distracted by decorative styling',
                    'Figma disables colors until Month 2',
                    'Wireframes automatically generate SQL tables',
                    'Users prefer unfinished black-and-white final apps',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Low-fi flows expose structural confusion early when changes cost minutes.',
                },
              ],
            },
          },
          {
            title: 'Low-Fidelity Wireframing & Designing All UI States',
            summary:
              'Never design only the "happy 10-item" state — plan Empty, Loading, Error, and Long-Text overflow states too.',
            durationMinutes: 30,
            content: `1. The Four Realities Every Screen Must Handle
- Ideal populated state (cards & tables)
- Empty state (clear headline + next action button when zero items exist)
- Loading skeleton state
- Validation / Network error state (clear recovery message).`,
            resources: [
              { label: 'Figma Guide to Wireframing', url: 'https://www.figma.com/resource-library/what-is-wireframing/', type: 'Link' },
            ],
            quiz: {
              title: 'UI States & Wireframing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should UI mockups explicitly design Empty and Error states alongside populated dashboards?',
                  options: [
                    'New users first land on empty states and real networks fail; un-designed fallback screens feel broken to users',
                    'Empty states improve CPU clock speed',
                    'Error states remove API validation',
                    'Empty screens hide navigation sidebars',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Edge-case states guide new users smoothly and build product trust.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Visual Hierarchy, Typography & Accessible Color Systems',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Apply 8pt spacing rhythm, legible typography scales, and WCAG AA contrast compliance.',
        outcomes: [
          'Establish effortless 3-second visual scanning hierarchy',
          'Verify foreground/background contrast ratios reliably',
        ],
        lessons: [
          {
            title: 'Visual Hierarchy, 8pt Spacing Scale & Typography',
            summary:
              'Make screens effortless to scan without clutter, overcrowded text, or competing primary buttons.',
            durationMinutes: 35,
            content: `1. Scanning & Rhythm Rules
- Use an 8px spacing scale (4, 8, 12, 16, 24, 32px) so whitespace groups related items naturally (Gestalt proximity).
- Limit each section to ONE clear primary CTA button and reserve secondary/ghost styles for secondary actions.`,
            resources: [
              { label: 'Refactoring UI Visual Hierarchy Tips', url: 'https://www.refactoringui.com/', type: 'Link' },
            ],
            quiz: {
              title: 'Visual Design Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'How does Gestalt Principle of Proximity reduce clutter without adding extra border boxes everywhere?',
                  options: [
                    'Tight spacing binds label-value pairs together while generous whitespace separates distinct groups naturally',
                    'Removes all margins cleanly to 0px',
                    'Makes every button identical bright red',
                    'Hides headings from mobile',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Intentional whitespace creates visual structure more cleanly than heavy nested lines.',
                },
              ],
            },
          },
          {
            title: 'WCAG AA Color Contrast & Semantic Status Tokens',
            summary:
              'Ensure readable typography for everyone — and never rely on color alone for status.',
            durationMinutes: 30,
            content: `1. Contrast & Color-Blind Safety
Verify >=4.5:1 text contrast (WCAG AA) for body labels and >=3:1 for large headings/UI controls. Always pair green/red status colors with clear text labels or icons ("Approved", "Revision Required") so color-blind users never lose meaning.`,
            resources: [
              { label: 'WebAIM Contrast Checker', url: 'https://webaim.org/resources/contrastchecker/', type: 'Link' },
            ],
            quiz: {
              title: 'Accessibility Design Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What minimum color contrast ratio does WCAG AA require for normal-sized body text?',
                  options: ['1.5 : 1', '2.0 : 1', '4.5 : 1', '1.0 : 1'],
                  correctOptionIndex: 2,
                  explanation: 'WCAG AA mandates at least 4.5:1 contrast for normal body copy.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Figma Design Systems: Components, Variants & Auto Layout',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Construct responsive reusable Figma libraries with semantic variables and interactive component variants.',
        outcomes: [
          'Build responsive Auto-Layout cards that adapt across breakpoints',
          'Maintain consistent Figma Tokens aligned with Tailwind CSS',
        ],
        lessons: [
          {
            title: 'Figma Auto Layout, Constraints & Responsive Breakpoints',
            summary:
              'Build fluid frames that expand cleanly like real CSS Flexbox instead of overlapping text on resize.',
            durationMinutes: 40,
            content: `1. Think Like Flexbox in Figma
Use Fill Container and Hug Contents thoughtfully inside Auto Layout frames so resizing a card frame from desktop 400px down to mobile 320px wraps badges and buttons gracefully without manual nudging.`,
            resources: [
              { label: 'Figma Learn: Auto Layout Guide', url: 'https://help.figma.com/hc/en-us/articles/5731482952599-Using-auto-layout', type: 'Link' },
            ],
            quiz: {
              title: 'Figma Auto Layout Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which Figma resizing setting lets a child text block stretch across available card width and wrap cleanly?',
                  options: ['Fill container', 'Fixed pixel width 10px', 'Absolute position without constraints', 'Locked aspect ratio'],
                  correctOptionIndex: 0,
                  explanation: '"Fill container" behaves like flex: 1 / width: 100%, adapting smoothly to parent container widths.',
                },
              ],
            },
          },
          {
            title: 'Component Variants, Interactive States & Design Tokens',
            summary:
              'Standardize Button, Input, Badge, and Modal families cleanly for fast iteration and engineering parity.',
            durationMinutes: 35,
            content: `1. Design Token Naming
Name variables semantically (bg-surface, text-muted, border-subtle, accent-primary) rather than raw hex values (#2563EB) so light/dark tweaks or brand updates propagate in one click.`,
            resources: [
              { label: 'Figma Variables & Tokens Guide', url: 'https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma', type: 'Link' },
            ],
            quiz: {
              title: 'Design Systems Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why name design tokens semantically (e.g., "status-danger") rather than color-literally ("red-500")?',
                  options: [
                    'Captures UI intent cleanly so theme adjustments or contrast updates never require hunting down unrelated red icons',
                    'Figma disables hex colors without semantic names',
                    'CSS forbids numbers in class names',
                    'Makes files load slower',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Semantic tokens bridge design intent cleanly to Tailwind/CSS variables.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Usability Testing & Developer Handoff',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Test clickable prototypes with real users objectively and deliver crystal-clear engineering specs.',
        outcomes: [
          'Run un-biased usability test sessions cleanly',
          'Annotate focus order, responsive breakpoints, and edge cases for engineers',
        ],
        lessons: [
          {
            title: 'Moderating Unbiased Usability Tests & Synthesizing Insights',
            summary:
              'Observe where users actually hesitate without leading them toward the right button.',
            durationMinutes: 30,
            content: `1. Golden Rule of Usability Testing
Give scenarios ("Show me how you would submit your weekly assignment"), then stay quiet! Never say "Now click the blue button on top right." Where 3 of 5 users hesitate reveals a real UI hierarchy flaw, not "user error".`,
            resources: [
              { label: 'NN/g: Why You Only Need to Test with 5 Users', url: 'https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/', type: 'Link' },
            ],
            quiz: {
              title: 'Usability Testing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'During a usability test, what should the facilitator do if a participant struggles for 15 seconds to locate the Submit action?',
                  options: [
                    'Observe silently or ask "What are you expecting to see right now?" rather than guiding their mouse immediately',
                    'Blame the user for not reading manuals',
                    'Cancel the study immediately',
                    'Tell them exact coordinates to click',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Unassisted observation exposes real discoverability gaps in navigation and CTA placement.',
                },
              ],
            },
          },
          {
            title: 'Engineering Handoff, Annotations & Dev Mode Specs',
            summary:
              'Collaborate smoothly with frontend developers from prototype to live deployed pixel parity.',
            durationMinutes: 25,
            content: `1. Clean Handoff Checklist
Group finalized flows on clearly labeled Figma pages ("01 Final Flows", "02 Components", "03 Archive"), document min/max text truncation rules, hover/focus states, and export crisp SVG/PNG brand assets cleanly.`,
            resources: [
              { label: 'Figma Guide to Developer Handoff', url: 'https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode', type: 'Link' },
            ],
            quiz: {
              title: 'Developer Handoff Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What details belong in a thorough Figma-to-Developer handoff beyond static screenshots?',
                  options: [
                    'Token mappings, responsive breakpoint behavior, hover/focus/disabled/error states, and max-length truncation specs',
                    'Only a single desktop PNG image',
                    'Production database passwords',
                    'Raw Photoshop PSDs without typography notes',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Explicit interactive states and responsive rules prevent back-and-forth during frontend implementation.',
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
    estimatedHours: 44,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Cybersecurity', 'Cyber Security', 'Security', 'InfoSec', 'AppSec'],
    description:
      'Learn defensive & application security fundamentals covering CIA triad, OWASP Top 10 web vulnerabilities, secure auth/session architecture, network hardening, DevSecOps, and incident triage.',
    objectives: [
      'Identify and remediate OWASP Top 10 flaws (Broken Access Control, Injection, XSS, CSRF, SSRF)',
      'Harden authentication, password hashing, TLS transport, CORS, and CSP headers',
      'Inspect Linux/network logs, suspicious HTTP requests, and firewall configurations',
      'Conduct structured threat modeling, security code reviews, and incident triage runbooks',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: OWASP Top 10 Vulnerability Audit & Threat Model',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Perform a defensive threat model and code audit identifying IDOR, missing rate-limits, and input sanitization gaps.',
        instructions:
          '1. Map trust boundaries using STRIDE.\n2. Document exact vulnerable pattern, exploit impact, and secure code fix.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Accurate identification of access-control gaps',
          'Practical non-breaking code remediation advice',
          'Clear severity prioritization',
        ],
      },
      {
        title: 'Task 2: Hardening Headers, CSP & Secure Session Implementation',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Implement strict Helmet/CSP headers, secure HTTP-only cookie options, bcrypt hashing, and secret-hygiene checks.',
        instructions:
          '1. Configure safe CSP directives cleanly.\n2. Verify CORS origin restrictions.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Strict security headers verified via curl -I',
          'Safe CORS configuration (no wildcard * with credentials)',
          'Zero committed secrets',
        ],
      },
      {
        title: 'Task 3: Incident Triage Playbook & Security Review Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Analyze simulated audit/access logs to reconstruct a credential-stuffing or unauthorized-access incident and author a containment runbook.',
        instructions:
          '1. Trace attacker IPs, endpoints targeted, and timeline from logs.\n2. Recommend short-term containment + long-term architectural fixes.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Accurate log correlation timeline',
          'Thorough containment & rotation steps',
          'Actionable preventive controls',
        ],
      },
    ],
    modules: [
      {
        title: 'Security Foundations, Threat Modeling & Trust Boundaries',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Think systematically about attackers, CIA triad guarantees, STRIDE threats, and defense in depth.',
        outcomes: [
          'Draw architecture data-flow diagrams with trust boundaries',
          'Prioritize risks accurately by impact and exploitability',
        ],
        lessons: [
          {
            title: 'CIA Triad, Least Privilege & Defense in Depth',
            summary:
              'Never rely on a single security gate — layer auth, validation, RBAC, TLS, and logging.',
            durationMinutes: 35,
            content: `1. Core Defensive Pillars
- Confidentiality (encryption + authorization), Integrity (validation + tamper detection), Availability (rate limits + backups).
- Defense in Depth ensures that if frontend checks fail, backend RBAC blocks unauthorized calls; if app credentials leak, scoped DB roles & firewalls limit damage.`,
            resources: [
              { label: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', type: 'Link' },
            ],
            quiz: {
              title: 'Security Foundations Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What does "Defense in Depth" mean in application engineering?',
                  options: [
                    'Stacking independent security controls (HTTPS, auth middleware, Zod validation, RBAC ownership, DB scoping) so a single gap does not compromise the whole system',
                    'Relying exclusively on a hidden admin URL',
                    'Disabling logging to save RAM',
                    'Writing all secrets in React frontend code',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Layered controls prevent single-point failures from turning into full breaches.',
                },
              ],
            },
          },
          {
            title: 'Practical Threat Modeling with STRIDE',
            summary:
              'Spot Spoofing, Tampering, Repudiation, Info Disclosure, DoS, and Elevation risks before writing code.',
            durationMinutes: 30,
            content: `1. Asking Four Threat Modeling Questions
1) What are we building (assets & trust boundaries)?
2) What can go wrong (STRIDE per boundary crossing)?
3) What controls mitigate each threat?
4) Did we verify those controls in tests?`,
            resources: [
              { label: 'OWASP Threat Modeling Process', url: 'https://owasp.org/www-community/Threat_Modeling_Process', type: 'Link' },
            ],
            quiz: {
              title: 'STRIDE Threat Modeling Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'A student modifying a JSON payload from {"role":"STUDENT"} to {"role":"SUPER_ADMIN"} during registration tests which STRIDE category?',
                  options: ['Elevation of Privilege & Tampering', 'Physical Theft', 'CPU Throttling', 'Syntax Highlighting'],
                  correctOptionIndex: 0,
                  explanation: 'Mass assignment lets attackers escalate privileges unless fields are strictly whitelisted on the backend.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'OWASP Top 10 Application Vulnerabilities & Fixes',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Understand and prevent Broken Access Control, Injection, XSS, CSRF, and SSRF in real code.',
        outcomes: [
          'Catch IDOR/BOLA bugs in REST endpoints',
          'Defeat SQL/NoSQL injection and XSS reliably',
        ],
        lessons: [
          {
            title: 'Broken Access Control (IDOR), XSS & Injection Defenses',
            summary:
              'Why access control ranks #1 in OWASP Top 10 and how parameterized queries + ownership checks prevent breaches.',
            durationMinutes: 40,
            content: `1. IDOR & Broken Access Control
Always verify req.user owns the target record or possesses required ADMIN role inside backend handlers.

2. Parameterized Queries & Output Encoding
Never concatenate untrusted strings into SQL, MongoDB $where/raw objects, or shell commands. Escape HTML dynamically (React JSX escapes strings by default — avoid dangerouslySetInnerHTML!).`,
            resources: [
              { label: 'OWASP Top 10 Web Application Risks', url: 'https://owasp.org/www-project-top-ten/', type: 'Link' },
            ],
            quiz: {
              title: 'OWASP Top 10 Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What vulnerability occurs when Student A changes "/api/documents/101" to "/api/documents/102" and downloads Student B’s Offer Letter?',
                  options: [
                    'Broken Object Level Authorization / IDOR',
                    'CSS Grid Overflow',
                    'Buffer Underflow',
                    'DNS Spoofing',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'IDOR occurs whenever endpoints fail to check record ownership against the authenticated user.',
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
                  explanation: 'Parameterized queries and strict input typing separate untrusted data from query commands.',
                },
              ],
            },
          },
          {
            title: 'SSRF, File Upload Risks & Safe Path Handling',
            summary:
              'Prevent malicious URL fetches and arbitrary file upload/path-traversal attacks.',
            durationMinutes: 30,
            content: `1. Securing File Uploads & URL Fetches
- Validate MIME types and binary file signatures, enforce size caps, generate safe UUID/GridFS filenames instead of raw user-supplied "../" paths.
- Never fetch arbitrary user-supplied URLs from internal backend servers (SSRF risk to cloud metadata 169.254.169.254!).`,
            resources: [
              { label: 'OWASP File Upload Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html', type: 'Link' },
            ],
            quiz: {
              title: 'Upload & SSRF Security Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must backend servers never trust raw user-supplied filenames like "../../.env" when storing or reading files?',
                  options: [
                    'Enables Directory/Path Traversal attacks reading or overwriting sensitive host/app files',
                    'Periods break UTF-8 encoding',
                    'Linux ignores file extensions',
                    'Makes files smaller',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Generate opaque server IDs (UUID/GridFS ObjectId) and validate normalized paths safely.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Auth, Cryptography, Transport & Browser Headers',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Configure secure password hashing, JWT hygiene, CORS restrictions, CSP, and HSTS cleanly.',
        outcomes: [
          'Distinguish hashing, encryption, and encoding accurately',
          'Harden HTTP security headers with Helmet & strict CORS',
        ],
        lessons: [
          {
            title: 'Passwords, Token Expiry & Cryptography Basics',
            summary:
              'Never invent custom crypto; use vetted bcrypt/Argon2, TLS 1.3, and short-lived tokens.',
            durationMinutes: 35,
            content: `1. Encoding vs Hashing vs Encryption
- Encoding (Base64): Reversible formatting, ZERO security!
- Hashing (bcrypt, Argon2): One-way salted verification for passwords.
- Encryption (AES-GCM, TLS): Reversible confidentiality requiring proper key management.`,
            resources: [
              { label: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', type: 'Link' },
            ],
            quiz: {
              title: 'Cryptography Hygiene Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Does Base64-encoding a JWT payload or API secret provide confidentiality?',
                  options: [
                    'No — Base64 is public reversible encoding that anyone can decode instantly; confidentiality requires encryption or keeping secrets server-side',
                    'Yes, Base64 is military-grade encryption',
                    'Only when stored in browser localStorage',
                    'Base64 automatically hashes strings with bcrypt',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'JWT claims are Base64URL-encoded and readable by clients; never place secrets inside JWT payloads.',
                },
              ],
            },
          },
          {
            title: 'Strict CORS, Content-Security-Policy (CSP) & HSTS',
            summary:
              'Block cross-origin credential theft and script injection inside user browsers.',
            durationMinutes: 35,
            content: `1. Browser Security Headers
Configure HSTS to enforce HTTPS, X-Content-Type-Options: nosniff, frame-ancestors 'self' against clickjacking, CSP restricting script-src, and explicit CORS allowlists (never reflect arbitrary Origin headers alongside Access-Control-Allow-Credentials: true!).`,
            resources: [
              { label: 'MDN: Content Security Policy (CSP)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP', type: 'Link' },
            ],
            quiz: {
              title: 'Browser Security Headers Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why is setting "Access-Control-Allow-Origin: *" alongside "Access-Control-Allow-Credentials: true" rejected by browsers and dangerous if mimicked by echoing Origin blindly?',
                  options: [
                    'Allows arbitrary untrusted websites to trigger authenticated cross-origin requests reading private user data',
                    'Disables JSON parsing in Express',
                    'Turns HTTPS into FTP',
                    'Clears MongoDB indexes',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Credentialed CORS must strictly validate an explicit trusted origin allowlist.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'DevSecOps, Secret Scanning & Incident Triage',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Prevent secret leaks in Git, audit third-party packages, and investigate suspicious logs calmly.',
        outcomes: [
          'Respond decisively to leaked credentials and CVEs',
          'Reconstruct attack timelines accurately from audit & HTTP logs',
        ],
        lessons: [
          {
            title: 'Dependency Auditing, Supply Chain Hygiene & Secret Rotation',
            summary:
              'Catch vulnerable packages early and know exact steps if an API key is ever committed to Git.',
            durationMinutes: 30,
            content: `1. If a Secret Ever Touches Git History
Deleting the line in a second commit is NOT enough — the secret still lives in Git commit history! Immediately revoke & rotate the leaked credential at the provider first, then clean history/enable push-protection scanners.`,
            resources: [
              { label: 'GitHub Secret Scanning Docs', url: 'https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning', type: 'Link' },
            ],
            quiz: {
              title: 'DevSecOps Hygiene Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the #1 immediate priority if a real database password or API key is accidentally pushed to a public GitHub repository?',
                  options: [
                    'Revoke and rotate the credential immediately at the provider — a follow-up commit alone leaves the key exposed in Git history',
                    'Only rename the local file on your laptop',
                    'Ignore it if deleted in commit #2',
                    'Turn off HTTPS',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Assume any pushed secret was scraped immediately; rotation invalidates the exposed credential.',
                },
              ],
            },
          },
          {
            title: 'Log Forensics, Alerting & Incident Containment',
            summary:
              'Detect brute-force bursts, anomalous 403 spikes, and privilege changes quickly.',
            durationMinutes: 30,
            content: `1. High-Signal Security Audit Trails
AuditLog entries recording login failures, password resets, admin user provisioning, and document access allow responders to trace exact timelines cleanly without exposing passwords or PII in logs.`,
            resources: [
              { label: 'OWASP Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html', type: 'Link' },
            ],
            quiz: {
              title: 'Security Monitoring Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which sensitive items must NEVER be written into application or audit log files?',
                  options: [
                    'Plaintext passwords, raw JWT/session tokens, and full database connection strings',
                    'UTC timestamps and route paths',
                    'HTTP 403 status codes',
                    'Action names like LOGIN_FAILED',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Logs are often replicated broadly; logging secrets creates secondary exposure vectors.',
                },
              ],
            },
          },
        ],
      },
    ],
  },
];
