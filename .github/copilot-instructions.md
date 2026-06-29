<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan:

**Feature**: HotAC Core Data Models  
**Plan**: [specs/001-hotac-core-models/plan.md](../specs/001-hotac-core-models/plan.md)  
**Branch**: 001-hotac-core-models  

**Key Artifacts**:
- [Specification](../specs/001-hotac-core-models/spec.md) — 4 user stories, 11 requirements, 6 success criteria
- [Data Model](../specs/001-hotac-core-models/data-model.md) — Cosmos DB Postgres schema (6 entities)
- [API Contracts](../specs/001-hotac-core-models/contracts/) — REST endpoints for campaigns, pilots, ships, encounters
- [Quickstart](../specs/001-hotac-core-models/quickstart.md) — Mobile validation scenarios (4 scenarios)
- [Research](../specs/001-hotac-core-models/research.md) — Technical decisions (optimistic locking, RLS, soft delete, etc.)

**Tech Stack**: Next.js 15 + React 19, TypeScript (strict), Azure Functions (Node.js), Cosmos DB, Azure AD B2C, Vitest, Playwright

**Constitution**: [.specify/memory/constitution.md](./.specify/memory/constitution.md) — 5 governance principles, approved v1.0.0
<!-- SPECKIT END -->
