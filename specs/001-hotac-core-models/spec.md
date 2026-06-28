# Feature Specification: HotAC Core Data Models

**Feature Branch**: `001-hotac-core-models`

**Created**: 2026-06-27

**Status**: Draft

**Input**: User description: "Define core models for a Heroes of the Aturi Cluster (HotAC) v0.7 campaign and player ship manager that is mobile-friendly and hosted on the azure tech stack"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Campaign and Pilot Foundation (Priority: P1)

A campaign manager needs to organize multiple pilots and their progression within a single HotAC campaign. The system must allow creating a campaign, inviting pilots, and tracking each pilot's status (active, KIA, retired).

**Why this priority**: This is the foundational data structure; without campaigns and pilots, no other features can exist. All other data (ships, encounters) depends on these entities.

**Independent Test**: Can create a campaign, add pilots to it, retrieve pilot list for a campaign, and update pilot status independently of ship or encounter data.

**Acceptance Scenarios**:

1. **Given** a user creates a campaign with name "Bespin Run v1", **When** the system stores it, **Then** the campaign has a unique ID, created timestamp, and belongs to the authenticated user.
2. **Given** a pilot is added to a campaign, **When** the pilot joins, **Then** the pilot record links to the campaign and is assigned a sequential callsign number (e.g., Pilot 1, Pilot 2).
3. **Given** a pilot's status changes from "active" to "KIA", **When** the update is persisted, **Then** the pilot's status reflects the change and the update timestamp is recorded.
4. **Given** a campaign manager requests all pilots, **When** filtering by status, **Then** only pilots matching the status filter are returned (e.g., only active pilots).

---

### User Story 2 - Ship Configuration & Loadout (Priority: P1)

A player needs to define and update their ship configuration, including chassis, loadout (weapons, upgrades), current damage state, and pilot skills/attributes. The ship model must support the complexity of HotAC v0.7 loadouts while remaining mobile-friendly.

**Why this priority**: Ship data is equally foundational—players need to track their ship state across encounters. This supports both the campaign manager view and individual pilot views on mobile.

**Independent Test**: Can define a ship with chassis, loadout components, skills, and damage state; retrieve ship configuration; and update damage/loadout independently of campaign or encounter data.

**Acceptance Scenarios**:

1. **Given** a pilot creates a new ship with chassis "TIE/ln (x1)", **When** the ship is saved, **Then** the ship has a unique ID, is linked to the pilot, and stores baseline stats (shields, hull points, agility).
2. **Given** a pilot adds weapons to their loadout (e.g., 2x Cannon, 1x Missile), **When** the loadout is saved, **Then** the system validates weapon compatibility with the chassis and stores the configuration.
3. **Given** a ship takes damage during an encounter, **When** the pilot updates damage state, **Then** the system tracks current hull integrity, shield status, and critical damage (system damage) separately.
4. **Given** a pilot purchases a skill upgrade using XP (Pilot Skill, Gunnery, Tactics, Leadership, etc.), **When** the purchase is recorded, **Then** the system deducts XP from the pilot, increments the skill rank, and validates the purchase is legal (e.g., pilot has enough XP, skill is not already at max).

---

### User Story 3 - Encounter Tracking & Battle Log (Priority: P2)

A campaign needs to record each encounter (battle), including date, enemy configuration, outcome, and pilot performance. This allows campaign managers to track pilot progression and generate statistics.

**Why this priority**: Encounters are critical for long-term progression and narrative, but the system can function without them initially. Once campaigns and ships exist, encounters become the next logical step.

**Independent Test**: Can create an encounter record, link pilots and ships to it, record battle outcomes, and retrieve encounter history without requiring campaign or ship updates.

**Acceptance Scenarios**:

1. **Given** a battle is completed, **When** the campaign manager records the encounter with enemy configuration and results, **Then** the encounter is linked to the campaign and stores encounter date, enemy type, and outcome (win/loss/draw).
2. **Given** an encounter is recorded, **When** pilot performance data is added (shots fired, hits, damage dealt), **Then** the system calculates kill credit and updates pilot statistics.
3. **Given** a campaign manager queries encounter history, **When** filtering by date range or enemy type, **Then** only matching encounters are returned with full details (pilots involved, ship configs at the time, outcomes).

---

### User Story 4 - Data Integrity & Relationships (Priority: P2)

The system must enforce data relationships (campaigns own pilots, pilots own ships, encounters reference pilots/ships) and ensure data consistency across updates.

**Why this priority**: Essential for data quality, but can be implemented after basic CRUD for campaigns, pilots, ships, and encounters is working.

**Independent Test**: Can verify that deleting a campaign cascades appropriately, that pilots cannot exist without a campaign, ships link to pilots, and encounters reference valid pilots/ships at the time of recording.

**Acceptance Scenarios**:

1. **Given** a campaign is deleted, **When** the deletion is confirmed, **Then** all associated pilots and ships are either archived or deleted according to retention policy.
2. **Given** a pilot is added to a campaign, **When** a ship is created for that pilot, **Then** the ship's campaign context is automatically inferred from the pilot's campaign.
3. **Given** an encounter references a pilot's ship, **When** the ship configuration is later modified, **Then** the historical encounter record preserves the ship state at the time of the encounter (no retroactive changes).

---

### Edge Cases

- What happens when a pilot is marked KIA but previously created ships? → Ships remain in history; new ships cannot be added for KIA pilots.
- What if a user tries to add a pilot to a campaign they don't own? → System enforces row-level security; operation is rejected.
- How does the system handle concurrent updates to a ship's loadout by multiple users? → Optimistic locking: each entity (Ship, Loadout) has a version field; updates checked against current version; stale update rejected with 409 Conflict response; client must refetch and retry.
- What if an encounter is recorded but the pilot/ship is later deleted? → Encounter record persists with historical snapshot; deletion must handle foreign key constraints.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow authenticated users to create and own campaigns.
- **FR-002**: System MUST allow campaign managers to invite/add pilots to a campaign and track their status (active, KIA, retired, inactive).
- **FR-003**: System MUST store pilot metadata: callsign, player name, faction allegiance, current pilot skill level, and experience points.
- **FR-004**: System MUST allow pilots to define ships with chassis selection, baseline stats (shields, hull points, agility), and upgrade slots.
- **FR-005**: System MUST support HotAC v0.7 loadout management: weapons (cannons, missiles, torpedoes), upgrades (shields, engines, astromechs), and modifications.
- **FR-006**: System MUST track ship state: current damage (hull integrity, shield status, system damage), upgrade availability, and consumable ammo.
- **FR-007**: System MUST record pilot skills and enforce v0.7 progression rules: Pilot Skill is purchased with XP (not automatically calculated); Gunnery, Tactics, Leadership, and other skills are likewise purchased upgrades.
- **FR-008**: System MUST store encounter records with enemy configuration, date, outcome, and pilot performance metrics.
- **FR-009**: System MUST enforce row-level security: pilots can only modify their own ships; campaign managers can manage pilots within their campaign.
- **FR-010**: System MUST validate all data against HotAC v0.7 rules (e.g., weapon compatibility, skill limits, upgrade slots).
- **FR-011**: System MUST support historical snapshots: when an encounter is recorded, the system captures the ship/pilot state at that moment for later review.
- **FR-012**: System MUST expose campaign, pilot, ship, loadout, and encounter operations via REST API with JSON payloads.

### Key Entities

- **Campaign**: Represents a HotAC campaign. Attributes: id (UUID), name, created_by (user_id), created_at, updated_at, status (active/paused/completed), campaign_notes, version (optimistic lock counter), deleted_at (soft delete marker).
- **Pilot**: Represents a player flying in a campaign. Attributes: id (UUID), campaign_id (FK), pilot_name, callsign_number, player_name, faction, status (active/KIA/retired/inactive), pilot_skill (1-8, max 8), gunnery (0-4, max 4), tactics (0-4, max 4), leadership (0-4, max 4), experience_points, created_at, updated_at, version, deleted_at.
- **Ship**: Represents a player's ship configuration. Attributes: id (UUID), pilot_id (FK), chassis (e.g., "TIE/ln (x1)"), shields (current/max), hull_points (current/max), agility, loadout_id (FK to Loadout), system_damage (list of damaged systems), created_at, retired_at, status (active/destroyed/retired), version, deleted_at.
- **Loadout**: Represents a ship's equipment configuration. Attributes: id (UUID), ship_id (FK), weapons (array of weapon records with type/quantity/mods), upgrades (array of upgrade slots with contents), cost_points, created_at, updated_at, version, deleted_at.
- **Weapon**: Represents a weapon in a loadout. Attributes: type (Cannon, Missile, Torpedo, etc.), quantity, modifications (array of mod names), fired_this_round (ammo tracking).
- **Encounter**: Represents a battle/encounter. Attributes: id (UUID), campaign_id (FK), encounter_date, enemy_type (e.g., "Bounty Hunter", "Imperials"), enemy_count, outcome (win/loss/draw), pilot_performance (array of {pilot_id, shots_fired, hits, damage_dealt, kill_credit}), ship_snapshots (JSONB array capturing ship/loadout state at encounter time for FR-011), encounter_notes, created_at, version, deleted_at.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Data model supports storing campaign, pilot, ship, loadout, and encounter information without loss of fidelity (all HotAC v0.7 rules are representable).
- **SC-002**: Queries for campaign, pilot list, ship configuration, and encounter history complete within 200ms on average (p95 <500ms) with up to 100 campaigns and 1000 pilots.
- **SC-003**: Mobile clients can render campaign/pilot/ship views on 4.5" screens without horizontal scrolling; all form inputs are touch-friendly (44×44px minimum).
- **SC-004**: Data relationships are enforced: no orphaned pilots, ships, or encounters; row-level security prevents unauthorized access (100% of access control tests pass).
- **SC-005**: Historical snapshots preserve ship/pilot state at the time of encounter recording; no retroactive data changes affect historical records.
- **SC-006**: 95%+ of functional requirements are testable and verified via automated tests (unit + integration).

## Assumptions

- **Users**: Campaign managers (typically a player running the HotAC campaign) and pilots (individual players in the campaign).
- **Authentication**: Azure AD B2C or Static Web Apps auth is available; row-level security is enforced at the API layer and database.
- **Database**: Cosmos DB (Postgres API) provides the persistence layer; schema migrations are versioned and backward-compatible.
- **Scope**: This specification defines the core data model, REST API contracts, and mobile-first frontend implementation for campaign and ship management. Full rules-engine logic (e.g., calculating pilot survival chance) is Phase 2 and out of scope.
- **HotAC v0.7 Rules**: The system assumes v0.7 rule knowledge (pilot skills, ship loadouts, progression mechanics). Full rules engine implementation (e.g., calculating pilot survival chance) is Phase 2; this spec focuses on data representation.
- **Offline Support**: Data is synced via API; offline caching is out of scope for this spec (handled by React Query layer in frontend).
- **File Uploads**: Ship/campaign images and PDF export are out of scope; core models focus on structured data only.
- **Data Retention**: Deletes use soft delete (logical delete with `deleted_at` timestamp). Hard delete occurs automatically after 90 days, allowing users to recover accidentally deleted data within the window and meeting GDPR compliance timelines.

## Clarifications

### Session 2026-06-27

- Q: How are pilot skills purchased and progressed? → A: Pilot Skill is purchased with XP (not automatically calculated); Gunnery, Tactics, Leadership, and other skills are likewise purchased upgrades.
- Q: What API protocol? → A: REST with JSON payloads.
- Q: Data deletion retention policy? → A: Soft delete (logical) with 90-day hard delete window; allows recovery and GDPR compliance.
- Q: Concurrent update conflict resolution? → A: Optimistic locking with version field per entity; stale updates rejected (409 Conflict); client refetches and retries.
- Q: What are the HotAC v0.7 skill max values? → A: pilot_skill max 8; gunnery/tactics/leadership max 4 each (per HotAC v0.7 upgrade trees). XP cost per rank: 1 XP per rank for gunnery/tactics/leadership, 2 XP per rank for pilot_skill.
- Q: What weapon-chassis compatibility rules apply? → A: Any chassis may equip Cannons; Missiles and Torpedoes require a matching launch tube upgrade slot. Maximum weapon slots per chassis are defined in hotac-rules.ts; see data-model.md for loadout validation task T056.
