# Research: HotAC Core Data Models

**Phase**: 0 (unknowns resolution)  
**Date**: 2026-06-27  
**Status**: Complete

## Research Tasks & Findings

### 1. Cosmos DB Postgres API Patterns

**Question**: How to structure schema for optimal query performance (<200ms)?

**Findings**:
- Use Cosmos DB Postgres API (managed PostgreSQL-compatible API)
- Define explicit PRIMARY KEY (UUID) on all tables
- Add indexes on foreign keys (campaign_id, pilot_id, created_by) for join performance
- Add index on deleted_at for soft delete queries
- Use JSONB for weapons/upgrades arrays (flexible schema within Loadout)
- Partition by campaign_id for horizontal scaling

**Decision**: Relational schema with JSONB for flexible arrays. Indexes on campaign_id, deleted_at, status (for filtering). No denormalization needed for MVP.

**Rationale**: Aligns with Cosmos DB Postgres API strengths; supports range queries and filtering without N+1 queries.

---

### 2. Azure Functions TypeScript Setup

**Question**: Best practices for TypeScript, bundling, local development?

**Findings**:
- Use Azure Functions Core Tools for local dev (func start)
- TypeScript: esbuild for fast bundling; ts-node for development
- OpenAPI support via @azure/functions or Swagger plugin
- Testing: vitest + @azure/functions/testing utilities
- Dependency injection: use Service Locator or simple factory pattern

**Decision**: esbuild for prod bundling; ts-node for local dev; OpenAPI plugin for auto-generated docs.

**Rationale**: Fast iteration, minimal config, auto-generated API docs reduce manual work (low cost of execution).

---

### 3. Row-Level Security (RLS) in Cosmos DB + Functions

**Question**: How to enforce that users only access their own campaigns/ships?

**Findings**:
- Cosmos DB doesn't have built-in RLS (unlike Azure SQL)
- Implement in application layer: middleware in Functions validates Authorization header, extracts user_id
- Query filtering: add WHERE clause `created_by = {user_id}` or `campaign.created_by = {user_id}`
- Database constraints: no enforcement at DB layer; rely on API validation

**Decision**: Middleware layer extracts user_id from JWT (Azure AD B2C); all queries filtered by user context.

**Rationale**: Simple, explicit, auditable. Matches least-privilege principle.

---

### 4. Optimistic Locking Strategy

**Question**: How to handle concurrent updates without blocking?

**Findings**:
- Option A: Use Cosmos DB etag (automatic per document)
- Option B: Explicit version counter (integer field)
- Option A pros: automatic, minimal code
- Option B pros: explicit, easier debugging, human-readable conflict responses

**Decision**: Explicit version INTEGER field. On update, check current version matches; if not, return 409 Conflict with current version. Client retries with backoff.

**Rationale**: Explicit versioning aligns with "strong typing & single source of truth" principle. 409 response gives clear feedback to client.

---

### 5. Soft Delete + Hard Delete Automation

**Question**: How to implement 90-day soft delete window with automatic hard delete?

**Findings**:
- Option A: Cosmos DB TTL (time-to-live) on deleted_at timestamp
- Option B: Scheduled Azure Functions Timer trigger to query deleted_at < NOW() - 90 days and hard-delete
- Option A pros: automatic cleanup, simpler
- Option B pros: more control, audit trail, can delay if recovery needed

**Decision**: Soft delete (deleted_at field); scheduled Timer trigger (daily) to hard-delete records >90 days old.

**Rationale**: Balances GDPR compliance (right to be forgotten) with recovery window. Audit trail of when deletion occurred.

---

### 6. Mobile Form Optimization

**Question**: How to handle mobile UX with complex ship loadouts, offline support, real-time validation?

**Findings**:
- React Query: cache with 5min stale time; automatic refetch on focus
- Zod: schema-based validation (TypeScript-safe, reusable)
- localStorage: store draft forms locally; sync on network recovery
- 44×44px touch targets: enforce in component library (Tailwind)
- Single-column layout on mobile: media queries / responsive grid

**Decision**: React Query for caching/sync; Zod for validation; localStorage for drafts; Tailwind media queries for responsive UI.

**Rationale**: React Query reduces API load and supports offline; Zod ensures type-safe validation; localStorage provides graceful degradation; Tailwind simplifies mobile-first design (low cost).

---

## Summary: No Blocking Unknowns

✅ All research tasks completed. No NEEDS CLARIFICATION markers remain. Ready to proceed to Phase 1 (Design & Contracts).

**Key Decisions Encoded**:
- Explicit version field for optimistic locking
- Soft delete with 90-day hard delete window
- Middleware-enforced row-level security
- React Query + Zod for mobile forms
- Relational schema with JSONB for loadouts

**Next**: Generate data-model.md, contracts/, quickstart.md in Phase 1.
