# Tasks: HotAC Core Data Models

**Branch**: `001-hotac-core-models`  
**Feature**: Core data model for campaign and ship tracker  
**Input**: [Specification](spec.md), [Plan](plan.md), [Data Model](data-model.md), [Research](research.md), [Contracts](contracts/), [Quickstart](quickstart.md)

**Organization**: Tasks grouped by user story (US1-US4) to enable independent implementation and testing.

**Test Coverage Target**: 95%+ (SC-006) with >80% baseline per constitution; unit + integration tests per story

---

## Phase 1: Setup & Shared Infrastructure

**Purpose**: Project initialization, database setup, middleware foundation

- [x] T001 Initialize backend TypeScript project structure with src/{models,services,api,middleware,db} directories
- [x] T002 Set up Azure Functions local development (Core Tools, func start, tsconfig.json, esbuild bundler)
- [ ] T003 Configure Cosmos DB Postgres API connection string and connection pooling in backend/src/db/connection.ts
- [ ] T004 Create base middleware for request logging, error handling, CORS in backend/src/middleware/base.ts
- [ ] T005 Set up Azure AD B2C authentication middleware with JWT token extraction in backend/src/middleware/auth.ts
- [x] T006 Initialize frontend Next.js project structure with src/{pages,components,hooks,services} directories
- [x] T007 Configure frontend environment variables for API endpoint, Auth config in frontend/.env.local
- [x] T008 Set up Vitest configuration with >80% coverage reporting in vitest.config.ts
- [x] T009 Set up Playwright configuration for e2e tests in playwright.config.ts
- [x] T010 Create shared TypeScript types/interfaces from data-model.md in backend/src/types/index.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure required by all user stories

- [x] T011 [P] Create Cosmos DB schema migration (users, campaigns, pilots, ships, loadouts, encounters tables) in backend/src/db/migrations/001-create-schema.sql
- [x] T012 [P] Implement database connection and query helper functions in backend/src/db/client.ts
- [x] T013 [P] Create row-level security (RLS) middleware to extract user_id from JWT and filter queries in backend/src/middleware/rls.ts
- [x] T014 Implement soft delete query helper (WHERE deleted_at IS NULL) in backend/src/db/soft-delete.ts
- [x] T015 Create error response handler for 409 Conflict (optimistic lock version mismatch) in backend/src/middleware/error-handler.ts
- [ ] T016 [P] Set up React Query provider and hooks for API caching in frontend/src/hooks/useQuery.ts
- [ ] T017 [P] Create API client service with base axios configuration in frontend/src/services/api.ts
- [x] T018 [P] Implement Zod validation schemas for all entities in backend/src/validation/schemas.ts
- [ ] T019 Create integration test utilities (test database, auth mocks) in backend/src/__tests__/setup.ts

---

## Phase 3: User Story 1 - Campaign and Pilot Foundation (P1)

**Goal**: Enable users to create campaigns and add pilots with status tracking

**Independent Test Criteria**:
- Can create a campaign via API and retrieve it
- Can add pilots to a campaign
- Can filter pilots by status
- Can update pilot status
- Row-level security prevents unauthorized access

### Backend Tasks (Campaigns & Pilots Model & Service)

- [x] T020 [US1] Create Campaign entity definition and TypeScript type in backend/src/types/campaign.ts
- [x] T021 [US1] Create Pilot entity definition and TypeScript type in backend/src/types/pilot.ts
- [x] T022 [US1] [P] Implement CampaignService class with createCampaign, getCampaign, listCampaigns, updateCampaign, deleteCampaign methods in backend/src/services/campaign-service.ts
- [x] T023 [US1] [P] Implement PilotService class with addPilot, getPilot, listPilots, updatePilotStatus, deletePilot methods in backend/src/services/pilot-service.ts
- [x] T024 [US1] Implement automatic callsign_number assignment in PilotService.addPilot (sequential per campaign) in backend/src/services/pilot-service.ts

### Backend Tasks (Campaigns & Pilots API Endpoints)

- [ ] T025 [US1] [P] Create POST /api/campaigns endpoint to create campaign in backend/src/api/campaigns/index.ts
- [ ] T026 [US1] [P] Create GET /api/campaigns endpoint to list user's campaigns with status/limit/offset filtering in backend/src/api/campaigns/index.ts
- [ ] T027 [US1] [P] Create GET /api/campaigns/{id} endpoint to retrieve campaign details in backend/src/api/campaigns/[id].ts
- [ ] T028 [US1] [P] Create PUT /api/campaigns/{id} endpoint with optimistic locking (version check, 409 response) in backend/src/api/campaigns/[id].ts
- [ ] T029 [US1] [P] Create DELETE /api/campaigns/{id} endpoint (soft delete) in backend/src/api/campaigns/[id].ts
- [ ] T030 [US1] [P] Create POST /api/campaigns/{campaignId}/pilots endpoint to add pilot in backend/src/api/campaigns/[id]/pilots/index.ts
- [ ] T031 [US1] [P] Create GET /api/campaigns/{campaignId}/pilots endpoint with status filtering in backend/src/api/campaigns/[id]/pilots/index.ts
- [ ] T032 [US1] [P] Create PUT /api/campaigns/{campaignId}/pilots/{pilotId} endpoint with version locking in backend/src/api/campaigns/[id]/pilots/[pilotId].ts
- [ ] T033 [US1] [P] Create DELETE /api/campaigns/{campaignId}/pilots/{pilotId} endpoint (soft delete) in backend/src/api/campaigns/[id]/pilots/[pilotId].ts

### Frontend Tasks (Campaigns & Pilots UI)

- [ ] T034 [US1] Create useQueryCampaigns custom hook with React Query in frontend/src/hooks/useQueryCampaigns.ts
- [ ] T035 [US1] Create useMutateCampaign custom hook for create/update/delete in frontend/src/hooks/useMutateCampaign.ts
- [ ] T036 [US1] [P] Create CampaignForm component with mobile-friendly inputs (44Ã—44px, single-column) in frontend/src/components/CampaignForm.tsx
- [ ] T037 [US1] [P] Create CampaignList component with status filter in frontend/src/components/CampaignList.tsx
- [ ] T038 [US1] [P] Create PilotForm component for adding pilots to campaign in frontend/src/components/PilotForm.tsx
- [ ] T039 [US1] [P] Create PilotList component with status filter in frontend/src/components/PilotList.tsx
- [ ] T040 [US1] Create campaigns page (frontend/src/pages/campaigns.tsx) integrating CampaignList and routing
- [ ] T041 [US1] Create campaign detail page (frontend/src/pages/campaigns/[id].tsx) integrating PilotList and forms

### Tests (Unit + Integration)

- [ ] T042 [US1] [P] Write integration tests for CampaignService (create, list, update, delete) in backend/src/__tests__/services/campaign-service.test.ts
- [ ] T043 [US1] [P] Write integration tests for PilotService (add, list, update status) in backend/src/__tests__/services/pilot-service.test.ts
- [ ] T044 [US1] [P] Write API endpoint tests for POST /campaigns in backend/src/__tests__/api/campaigns.test.ts
- [ ] T045 [US1] [P] Write API endpoint tests for GET /campaigns, filtering, pagination in backend/src/__tests__/api/campaigns.test.ts
- [ ] T046 [US1] Write API endpoint tests for PUT /campaigns with optimistic locking (409 conflict) in backend/src/__tests__/api/campaigns.test.ts
- [ ] T047 [US1] Write API endpoint tests for POST /campaigns/{id}/pilots in backend/src/__tests__/api/pilots.test.ts
- [ ] T048 [US1] Write component tests for CampaignForm (render, submit, validation) in frontend/src/__tests__/components/CampaignForm.test.tsx
- [ ] T049 [US1] Write component tests for PilotForm (render, submit, error handling) in frontend/src/__tests__/components/PilotForm.test.tsx
- [ ] T050 [US1] Write e2e test for "Create campaign, add pilot, list pilots" flow in frontend/e2e/campaign-pilot-flow.spec.ts

---

## Phase 4: User Story 2 - Ship Configuration & Loadout (P1)

**Goal**: Enable pilots to create ships with loadouts and track damage state

**Independent Test Criteria**:
- Can create a ship for a pilot
- Can add/update loadout (weapons, upgrades)
- Can track and update damage state
- Can update pilot skills with XP
- Ship state persists and is queryable independently

### Backend Tasks (Ship & Loadout Model & Service)

- [x] T051 [US2] Create Ship entity definition and TypeScript type in backend/src/types/ship.ts
- [x] T052 [US2] Create Loadout entity definition and TypeScript type in backend/src/types/loadout.ts
- [x] T053 [US2] [P] Implement ShipService class with createShip, getShip, listShips, updateShipDamage, updateShipLoadout methods in backend/src/services/ship-service.ts
- [x] T054 [US2] [P] Implement LoadoutService class with createLoadout, updateLoadout, validateLoadout (cost, compatibility) in backend/src/services/loadout-service.ts
- [ ] T055 [US2] Add skill upgrade methods to PilotService: purchaseSkill(XP cost) with validation in backend/src/services/pilot-service.ts
- [x] T056 [US2] Create HotAC v0.7 validation rules (weapon compatibility, skill limits) in backend/src/validation/hotac-rules.ts

### Backend Tasks (Ship & Loadout API Endpoints)

- [ ] T057 [US2] [P] Create POST /api/pilots/{pilotId}/ships endpoint in backend/src/api/pilots/[id]/ships/index.ts
- [ ] T058 [US2] [P] Create GET /api/pilots/{pilotId}/ships endpoint with status filtering in backend/src/api/pilots/[id]/ships/index.ts
- [ ] T059 [US2] [P] Create GET /api/pilots/{pilotId}/ships/{shipId} endpoint in backend/src/api/pilots/[id]/ships/[shipId].ts
- [ ] T060 [US2] [P] Create PUT /api/pilots/{pilotId}/ships/{shipId} endpoint (damage, loadout updates) with version locking in backend/src/api/pilots/[id]/ships/[shipId].ts
- [ ] T061 [US2] [P] Create DELETE /api/pilots/{pilotId}/ships/{shipId} endpoint (soft delete) in backend/src/api/pilots/[id]/ships/[shipId].ts
- [ ] T062 [US2] [P] Create POST /api/ships/{shipId}/loadouts endpoint in backend/src/api/ships/[id]/loadouts/index.ts
- [ ] T063 [US2] [P] Create PUT /api/ships/{shipId}/loadouts/{loadoutId} endpoint with version locking in backend/src/api/ships/[id]/loadouts/[loadoutId].ts
- [ ] T064 [US2] [P] Create PUT /api/pilots/{pilotId}/skills endpoint to purchase skills with XP in backend/src/api/pilots/[id]/skills.ts

### Frontend Tasks (Ship & Loadout UI)

- [ ] T065 [US2] Create useQueryShips custom hook with React Query in frontend/src/hooks/useQueryShips.ts
- [ ] T066 [US2] Create useMutateShip custom hook for create/update in frontend/src/hooks/useMutateShip.ts
- [ ] T067 [US2] [P] Create ShipForm component (chassis dropdown, baseline stats) with mobile-friendly layout in frontend/src/components/ShipForm.tsx
- [ ] T068 [US2] [P] Create LoadoutBuilder component (weapons, upgrades picker) with real-time cost calculation in frontend/src/components/LoadoutBuilder.tsx
- [ ] T069 [US2] [P] Create DamageTracker component (shields, hull, system damage) with increment/decrement buttons in frontend/src/components/DamageTracker.tsx
- [ ] T070 [US2] [P] Create SkillUpgradeForm component (XP to purchase skills) in frontend/src/components/SkillUpgradeForm.tsx
- [ ] T071 [US2] Create ShipList component in frontend/src/components/ShipList.tsx
- [ ] T072 [US2] Create ship detail page (frontend/src/pages/pilots/[pilotId]/ships/[shipId].tsx)

### Tests (Unit + Integration)

- [ ] T073 [US2] [P] Write integration tests for ShipService in backend/src/__tests__/services/ship-service.test.ts
- [ ] T074 [US2] [P] Write integration tests for LoadoutService (validation, compatibility) in backend/src/__tests__/services/loadout-service.test.ts
- [ ] T075 [US2] Write HotAC rules validation tests (weapon compatibility, skill limits) in backend/src/__tests__/validation/hotac-rules.test.ts
- [ ] T076 [US2] [P] Write API endpoint tests for POST /pilots/{id}/ships in backend/src/__tests__/api/ships.test.ts
- [ ] T077 [US2] [P] Write API endpoint tests for PUT /pilots/{id}/ships/{shipId} (damage, loadout, version locking) in backend/src/__tests__/api/ships.test.ts
- [ ] T078 [US2] Write component tests for ShipForm in frontend/src/__tests__/components/ShipForm.test.tsx
- [ ] T079 [US2] Write component tests for LoadoutBuilder in frontend/src/__tests__/components/LoadoutBuilder.test.tsx
- [ ] T080 [US2] Write component tests for DamageTracker in frontend/src/__tests__/components/DamageTracker.test.tsx
- [ ] T081 [US2] Write e2e test for "Create ship, configure loadout, update damage" flow in frontend/e2e/ship-configuration-flow.spec.ts

---

## Phase 5: User Story 3 - Encounter Tracking & Battle Log (P2)

**Goal**: Enable recording encounters and tracking pilot performance statistics

**Independent Test Criteria**:
- Can record encounter with enemy config and outcome
- Can add pilot performance data
- Can retrieve encounter history with filtering
- Historical snapshots preserve ship/pilot state

### Backend Tasks (Encounter Model & Service)

- [x] T082 [US3] Create Encounter entity definition and TypeScript type in backend/src/types/encounter.ts
- [x] T083 [US3] [P] Implement EncounterService class with recordEncounter, getEncounter, listEncounters, calculatePilotStats methods in backend/src/services/encounter-service.ts
- [x] T084 [US3] [P] Implement encounter snapshot logic: on encounter creation, serialize each participating pilot's current ship+loadout+pilot-stats into `ship_snapshots` JSONB column (immutable after write) in backend/src/services/encounter-service.ts
- [ ] T085 [US3] Add helper to calculate kill credit and damage metrics from pilot performance data in backend/src/services/encounter-service.ts

### Backend Tasks (Encounter API Endpoints)

- [ ] T086 [US3] [P] Create POST /api/campaigns/{campaignId}/encounters endpoint to record encounter in backend/src/api/campaigns/[id]/encounters/index.ts
- [ ] T087 [US3] [P] Create GET /api/campaigns/{campaignId}/encounters endpoint with date range, enemy type, outcome filtering in backend/src/api/campaigns/[id]/encounters/index.ts
- [ ] T088 [US3] [P] Create GET /api/campaigns/{campaignId}/encounters/{encounterId} endpoint in backend/src/api/campaigns/[id]/encounters/[encounterId].ts
- [ ] T089 [US3] [P] Create GET /api/pilots/{pilotId}/statistics endpoint (encounter history, kill count, survival rate) in backend/src/api/pilots/[id]/statistics.ts

### Frontend Tasks (Encounter UI)

- [ ] T090 [US3] Create useQueryEncounters custom hook with React Query in frontend/src/hooks/useQueryEncounters.ts
- [ ] T091 [US3] Create useMutateEncounter custom hook in frontend/src/hooks/useMutateEncounter.ts
- [ ] T092 [US3] [P] Create EncounterForm component (date picker, enemy config, pilot selection) with mobile UI in frontend/src/components/EncounterForm.tsx
- [ ] T093 [US3] [P] Create PilotPerformanceForm component (shots, hits, damage, kill credit) with numeric input buttons in frontend/src/components/PilotPerformanceForm.tsx
- [ ] T094 [US3] [P] Create EncounterList component with filtering (date, enemy type, outcome) in frontend/src/components/EncounterList.tsx
- [ ] T095 [US3] [P] Create PilotStatistics component (kill count, survival rate, average damage) in frontend/src/components/PilotStatistics.tsx
- [ ] T096 [US3] Create encounter list page (frontend/src/pages/campaigns/[id]/encounters.tsx)
- [ ] T097 [US3] Create pilot statistics page (frontend/src/pages/pilots/[pilotId]/statistics.tsx)

### Tests (Unit + Integration)

- [ ] T098 [US3] [P] Write integration tests for EncounterService in backend/src/__tests__/services/encounter-service.test.ts
- [ ] T099 [US3] Write snapshot preservation tests (encounter captures ship state at record time) in backend/src/__tests__/services/encounter-service.test.ts
- [ ] T100 [US3] [P] Write API endpoint tests for POST /campaigns/{id}/encounters in backend/src/__tests__/api/encounters.test.ts
- [ ] T101 [US3] [P] Write API endpoint tests for GET /campaigns/{id}/encounters with filtering in backend/src/__tests__/api/encounters.test.ts
- [ ] T102 [US3] [P] Write API endpoint tests for GET /pilots/{id}/statistics in backend/src/__tests__/api/pilots-stats.test.ts
- [ ] T103 [US3] Write component tests for EncounterForm in frontend/src/__tests__/components/EncounterForm.test.tsx
- [ ] T104 [US3] Write component tests for PilotPerformanceForm in frontend/src/__tests__/components/PilotPerformanceForm.test.tsx
- [ ] T105 [US3] Write e2e test for "Record encounter, view statistics" flow in frontend/e2e/encounter-tracking-flow.spec.ts

---

## Phase 6: User Story 4 - Data Integrity & Relationships (P2)

**Goal**: Enforce data relationships, soft delete cascades, historical preservation

**Independent Test Criteria**:
- Deleting campaign cascades to pilots, ships, encounters
- Historical encounters preserve ship/pilot state
- Concurrent updates handled with optimistic locking
- Orphaned data cannot exist

### Backend Tasks (Relationships & Integrity)

- [ ] T106 [US4] Implement cascade soft-delete logic in CampaignService.deleteCampaign (campaign â†’ pilots â†’ ships â†’ encounters) in backend/src/services/campaign-service.ts
- [ ] T107 [US4] Implement cascade soft-delete logic in PilotService.deletePilot (pilot â†’ ships, encounters reference preserved) in backend/src/services/pilot-service.ts
- [ ] T108 [US4] Implement cascade soft-delete logic in ShipService.deleteShip in backend/src/services/ship-service.ts
- [ ] T109 [US4] [P] Add foreign key constraint validation in LoadoutService (loadout.ship_id must reference existing ship) in backend/src/services/loadout-service.ts
- [ ] T110 [US4] [P] Add foreign key constraint validation in EncounterService (encounter.campaign_id, pilot_ids must reference existing entities) in backend/src/services/encounter-service.ts
- [ ] T111 [US4] Create recovery endpoint GET /api/campaigns/{id}?include_deleted=true for soft-deleted campaigns in backend/src/api/campaigns/[id].ts
- [ ] T112 [US4] Create hard-delete scheduled job (Azure Timer Trigger) to delete records >90 days old in backend/src/functions/hard-delete-scheduled.ts
- [ ] T113 [US4] Implement comprehensive error handling for FK violations (return 409 or 422 with clear message) in backend/src/middleware/error-handler.ts

### Testing (Relationships & Integrity)

- [ ] T114 [US4] [P] Write integration tests for cascade soft-delete (campaign deletion cascades to pilots/ships) in backend/src/__tests__/services/cascade-delete.test.ts
- [ ] T115 [US4] [P] Write integration tests for FK constraints and orphaned data prevention in backend/src/__tests__/validation/foreign-keys.test.ts
- [ ] T116 [US4] Write integration test for hard-delete scheduled job (records >90 days deleted) in backend/src/__tests__/functions/hard-delete-scheduled.test.ts
- [ ] T117 [US4] Write API endpoint tests for soft-delete recovery (include_deleted query param) in backend/src/__tests__/api/recovery.test.ts
- [ ] T118 [US4] Write e2e test for "Delete campaign, verify cascade, attempt recovery" in frontend/e2e/data-integrity-flow.spec.ts
- [ ] T119 [US4] Write concurrent update test (two users update same entity, one gets 409, retries successfully) in backend/src/__tests__/api/optimistic-locking.test.ts

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Performance, documentation, deployment readiness

### Performance & Monitoring

- [ ] T120 [P] Add database query performance indexes (campaign_id, deleted_at, status on all tables) in backend/src/db/migrations/002-add-indexes.sql
- [ ] T121 [P] Add query logging and monitoring in backend/src/middleware/query-logger.ts
- [ ] T122 [P] Implement caching strategy for frequently-queried data (campaigns list, pilot stats) in backend/src/services/cache.ts
- [ ] T123 Add response time metrics collection in backend/src/middleware/metrics.ts

### Security & Validation

- [ ] T124 [P] Add input validation and sanitization for all string inputs (prevent SQL injection, XSS) in backend/src/validation/sanitizer.ts
- [ ] T125 [P] Add rate limiting middleware (prevent API abuse) in backend/src/middleware/rate-limit.ts
- [ ] T126 Implement audit logging for all data mutations in backend/src/middleware/audit-logger.ts
- [ ] T127 Write security tests (SQL injection, XSS, unauthorized access, RLS bypass attempts) in backend/src/__tests__/security/
- [ ] T138 [P] Implement WCAG 2.1 AA accessibility: add aria-labels, role attributes, and color contrast validation to all form components; audit with axe-core in frontend/src/__tests__/a11y/
- [ ] T139 Configure Azure Key Vault and replace .env.local DB credentials with Key Vault references; update auth middleware to use Key Vault secrets in backend/src/middleware/auth.ts and infra/key-vault.bicep

### Documentation & Deployment

- [ ] T128 [P] Create API OpenAPI/Swagger documentation in backend/openapi.yaml (auto-generated from contracts/)
- [ ] T129 [P] Write deployment guide (Azure Functions, Cosmos DB setup) in docs/DEPLOYMENT.md
- [ ] T130 [P] Write local development guide (setup, run tests, start local functions) in docs/DEVELOPMENT.md
- [ ] T131 Create database schema diagram (ERD) in docs/SCHEMA.md
- [ ] T132 Write architecture decision record (ADR) for optimistic locking and soft deletes in docs/ADR-001-optimistic-locking.md

### Integration & Final Validation

- [ ] T133 [P] Configure CI pipeline to automatically run full integration test suite on every PR in .github/workflows/ci.yml
- [ ] T134 [P] Configure CI pipeline to automatically run Playwright e2e suite on every PR in .github/workflows/ci.yml
- [ ] T135 Create performance baseline (query latency <200ms, API response <100ms) in backend/perf-baseline.ts
- [ ] T136 Validate 95%+ test coverage (unit + integration) with coverage report
- [ ] T137 Execute quickstart validation scenarios (all 4 scenarios from quickstart.md) in backend/e2e/quickstart-validation.spec.ts

---

## Task Dependencies & Execution Order

### Critical Path (Sequential):

1. **Phase 1 Setup** (T001-T010): Must complete first; blocks all other phases
2. **Phase 2 Foundational** (T011-T019): Must complete; blocks all user stories
3. **Phase 3 US1 (P1)** (T020-T050): Campaigns & Pilots; highest priority; can start after Phase 2
4. **Phase 4 US2 (P1)** (T051-T081): Ships & Loadout; can run in parallel with US1 after Phase 2
5. **Phase 5 US3 (P2)** (T082-T105): Encounters; depends on US1 & US2 completion
6. **Phase 6 US4 (P2)** (T106-T119): Data Integrity; depends on all services (US1, US2, US3)
7. **Phase 7 Polish** (T120-T137): Performance, security, deployment; last phase

### Parallelization Opportunities:

- **Phase 1 Setup**: T001-T010 can run in parallel (independent structure setup)
- **Phase 2 Foundational**: T011-T012 (DB schema) must complete before T013-T015; then all can parallelize
- **Phase 3 US1**: Backend (T020-T033) parallelize; then Frontend (T034-T041); then Tests (T042-T050)
- **Phase 4 US2**: Backend (T051-T064) parallelize; then Frontend (T065-T072); then Tests (T073-T081)
- **Phase 5 US3**: Backend (T082-T089) parallelize; then Frontend (T090-T097); then Tests (T098-T105)
- **Phase 6 US4**: Backend services (T106-T113) parallelize; then Tests (T114-T119)
- **Phase 7 Polish**: Performance (T120-T123), Security (T124-T127), Docs (T128-T132), Validation (T133-T137) can parallelize

### User Story Delivery (MVP Scope):

**MVP** (Minimum Viable Product): US1 + US2
- Required: Phase 1 Setup + Phase 2 Foundational + Phase 3 US1 + Phase 4 US2
- Tasks: T001-T081 (~80 tasks)
- Timeline: 3-4 weeks with 2 developers

**Post-MVP Phase 1**: Add US3 Encounter Tracking
- Adds: Phase 5 US3
- Tasks: T082-T105 (~24 tasks)
- Timeline: 1-2 weeks

**Post-MVP Phase 2**: Add US4 Data Integrity + Phase 7 Polish
- Adds: Phase 6 US4 + Phase 7 Polish
- Tasks: T106-T137 (~32 tasks)
- Timeline: 2-3 weeks

---

## Format Validation

âœ… **All tasks follow format**: `- [ ] [TaskID] [P?] [Story?] Description with file path`

âœ… **Checklist items**: All tasks use `- [ ]` markdown checkbox format

âœ… **Task IDs**: Sequential T001-T137 in execution order

âœ… **Parallelizable tasks**: Marked with `[P]` when independent (different files, no blocking dependencies)

âœ… **Story labels**: Phase 3-6 tasks marked with `[US1]`, `[US2]`, `[US3]`, or `[US4]`

âœ… **File paths**: All tasks include exact relative paths (backend/src/*, frontend/src/*)

âœ… **Independent testability**: Each user story has independent test criteria and can be implemented/tested separately

---

## Success Criteria

- [x] 137 tasks generated across 7 phases
- [x] 4 user stories broken down into actionable tasks
- [x] Tasks organized for parallel execution where possible
- [x] MVP scope clearly defined (US1 + US2)
- [x] Test coverage integrated per user story
- [x] Performance and security tasks included
- [x] All tasks follow strict checklist format with file paths

