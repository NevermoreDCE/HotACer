<!-- 
Sync Impact Report
==================
Version change: template → 1.0.0 (initial ratification)
New principles: I–V defined for HotAC-Manager
Governance: Lightweight amendment via PR comment rationale
Templates checked: plan-template.md ✓, spec-template.md ✓, tasks-template.md ✓
Follow-up TODOs: None (all placeholders filled)
-->

# HotAC-Manager Constitution

## Core Principles

### I. Low Cost of Execution
Every feature must be evaluated for implementation cost before acceptance. We prioritize lean solutions over feature completeness. Developers MUST justify new dependencies, API calls, or infrastructure before adding them. Optimization for deployment speed and operational simplicity is non-negotiable—if we can ship a feature 80% right in one day instead of 100% right in three days, we ship the 80% version. Technical debt is acceptable only when explicitly documented with a repayment plan.

### II. Mobile-First UX
All user interfaces are designed and tested on mobile devices first, then adapted for larger screens. Touch targets MUST be minimum 44×44px. Forms prioritize single-column layout on mobile. Network latency is expected—all features support offline caching and graceful degradation. Accessibility (WCAG 2.1 Level AA minimum) is embedded in mobile design, not added later. Analytics track mobile vs. desktop usage to guide feature decisions.

### III. Strong Typing & Single Source of Truth
TypeScript is mandatory for all application code. No `any` types; use `unknown` where necessary with explicit type guards. Database schema is the single source of truth for campaign data—API contracts and frontend types are generated or derived from schema, not manually invented. Data migrations require versioning and backward-compatibility planning. Schema changes go through code review before deployment.

### IV. Security & Least Privilege
User accounts operate under least-privilege: default deny, explicit grant. Campaigns and ship data are always scoped to the authenticated user's tenant. All API endpoints validate input and enforce row-level security. Secrets (API keys, DB credentials) live in Azure Key Vault, never in code. PDF rendering (Puppeteer) runs in sandboxed Azure Functions with minimal permissions. Regular penetration testing and dependency audits are part of release gates. Compliance (GDPR data export, deletion) is built in, not bolted on.

### V. Deterministic PDF Output
Ship sheets generated as PDFs MUST be byte-identical across runs with the same input data and version. All dynamic content (dates, calculations) is seeded from the campaign state, not system time. Font rendering uses embedded, versioned fonts. Image assets reference specific blob storage URIs with content hashes. PDF generation is tested end-to-end in CI/CD to catch rendering drift. Users can verify PDF integrity by comparing checksums across devices and sessions.

## Technology Stack & Constraints

### Frontend & UI
- Framework: Next.js (React) with TypeScript (strict mode, no `any`).
- Styling: Tailwind CSS for responsive, mobile-first design; or Material-UI if component consistency is required.
- State management: Zustand for local UI state; React Query for server sync, caching, and offline support.
- Testing: Playwright for end-to-end (including PDF rendering); Vitest for unit tests.
- Code quality: ESLint, Prettier, Husky precommit hooks; all PRs must pass linting and tests.

### Backend & API
- Runtime: Azure Functions (Node.js / TypeScript) for serverless campaign logic, PDF rendering, and REST/GraphQL endpoints.
- Database: Azure Cosmos DB (Postgres API) for managed, relational campaign and user data.
- Authentication: Azure AD B2C (or Azure Static Web Apps built-in auth) for secure, scalable identity.
- File storage: Azure Blob Storage with Azure CDN for images, ship templates, and generated PDFs.
- PDF rendering: Puppeteer (headless Chromium) in isolated Azure Functions for pixel-perfect HTML→PDF conversion.

### Observability & DevOps
- Telemetry: Azure Application Insights and Log Analytics for structured logging, error tracking, performance metrics.
- CI/CD: GitHub Actions for build, test, and deploy to Azure Static Web Apps (frontend) and Azure Functions (backend).
- Environment parity: Docker containers for reproducible local development; all production images versioned and scanned for vulnerabilities.

### Testing & Quality Gates
- Unit testing: Vitest with >80% coverage target on business logic.
- End-to-end: Playwright tests covering user workflows, including PDF rendering verification.
- Integration testing: Cosmos DB and Azure Functions integration tests in staging environment before production deploy.
- Security: Dependency audits (npm audit), SAST scanning in CI/CD, regular penetration testing.

## Development Workflow

### Code Review & Approval
- All PRs require at least one team review before merge.
- Reviewer MUST verify: (1) compliance with this constitution, (2) code is typed (no `any`), (3) new dependencies justified, (4) tests pass, (5) mobile UX respected.
- PR description MUST include: feature summary, justification for any tech debt or dependency additions, test coverage, and any security or performance implications.

### Merging & Deployment
- Only reviewed and approved PRs merge to `main`.
- CI/CD pipeline runs tests, linting, security scans on every PR; merge blocked if any gate fails.
- Staging environment reflects `main` branch; production deploys only after staging validation.
- Hotfixes to production MUST follow the same review process (no exceptions).

### Documentation
- Every feature includes one paragraph in the relevant README or wiki page explaining its purpose and usage.
- Schema changes are documented with migration steps; breaking API changes require a deprecation period or major version bump.
- Governance exceptions (e.g., skipping a principle for a justified reason) are documented in the PR with rationale and sponsor sign-off.

## Governance

### Amendment Process (Lightweight)
Amendments to this constitution are proposed via PR comment, reviewed by the team, and merged if consensus is reached. The PR commenter MUST explain why the change is needed and what impact it has (e.g., "Principle X needs clarification because Y; new guidance: Z"). No formal voting required; if no objections are raised within 48 hours, the amendment is approved.

### Version Numbering
- **MAJOR** (e.g., 2.0.0): Principle removal or fundamental redefinition; requires broad team discussion.
- **MINOR** (e.g., 1.1.0): New principle added or existing principle significantly expanded; communicated in team standup.
- **PATCH** (e.g., 1.0.1): Clarifications, wording, typo fixes, non-semantic refinements; low urgency.

### Compliance Review
- Every 30 days: Team lead spot-checks recent PRs against constitution principles; flag any drift.
- On breaking tech stack changes (e.g., database migration, new auth system): Full constitution review; may require amendments.
- New team members: Onboarded with constitution walkthrough before first code review.

---

**Version**: 1.0.0 | **Ratified**: 2026-06-27 | **Last Amended**: 2026-06-27
