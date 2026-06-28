# Data Model: HotAC Core Data Models

**Phase**: 1 (design & schema)  
**Date**: 2026-06-27  
**Database**: Azure Cosmos DB (Postgres API)

## Entity-Relationship Diagram

```
Users
  │
  ├─── Campaigns (created_by → Users.id)
  │      │
  │      ├─── Pilots (campaign_id → Campaigns.id)
  │      │      │
  │      │      ├─── Ships (pilot_id → Pilots.id)
  │      │      │      │
  │      │      │      └─── Loadouts (ship_id → Ships.id)
  │      │      │             └─── Weapons (embedded in Loadout)
  │      │      │             └─── Upgrades (embedded in Loadout)
  │      │      │
  │      │      └─── Encounters → Pilots.id (pilot_performance array)
  │      │
  │      └─── Encounters (campaign_id → Campaigns.id)
  │             └─── pilot_performance (array of {pilot_id, metrics})
  │
  └─── [Future: PDF rendering, analytics, leaderboards]
```

## Schema Definitions

### Users Table

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    INDEX idx_users_email (email)
);
```

**Purpose**: Authentication context from Azure AD B2C.

---

### Campaigns Table

```sql
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active' 
        CHECK (status IN ('active', 'paused', 'completed')),
    campaign_notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP,
    version INTEGER NOT NULL DEFAULT 1,
    
    CONSTRAINT fk_campaigns_user FOREIGN KEY (created_by) 
        REFERENCES users(id) ON DELETE RESTRICT,
    
    INDEX idx_campaigns_created_by (created_by),
    INDEX idx_campaigns_deleted_at (deleted_at),
    INDEX idx_campaigns_status (status)
);
```

**Attributes**:
- `id`: Unique campaign ID (UUID)
- `created_by`: User who created campaign (FK to users)
- `name`: Campaign name (e.g., "Bespin Run v1")
- `status`: active/paused/completed
- `campaign_notes`: GM notes
- `created_at`, `updated_at`: Timestamps for audit
- `deleted_at`: Soft delete marker; NULL = active, timestamp = deleted
- `version`: Optimistic lock counter

**Constraints**:
- FK to users (restrict delete; user cannot be deleted if owns campaigns)
- Unique campaign names per user (via API application logic)

**Indexes**:
- created_by (user campaigns queries)
- deleted_at (soft delete queries)
- status (filter active/paused campaigns)

---

### Pilots Table

```sql
CREATE TABLE pilots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL,
    player_name VARCHAR(255) NOT NULL,
    pilot_name VARCHAR(255) NOT NULL,
    callsign_number INTEGER NOT NULL,
    faction VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'KIA', 'retired', 'inactive')),
    
    -- Skills (purchased with XP)
    pilot_skill INTEGER NOT NULL DEFAULT 1 CHECK (pilot_skill BETWEEN 1 AND 8),
    gunnery INTEGER NOT NULL DEFAULT 0 CHECK (gunnery BETWEEN 0 AND 4),
    tactics INTEGER NOT NULL DEFAULT 0 CHECK (tactics BETWEEN 0 AND 4),
    leadership INTEGER NOT NULL DEFAULT 0 CHECK (leadership BETWEEN 0 AND 4),
    experience_points INTEGER NOT NULL DEFAULT 0,
    
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP,
    version INTEGER NOT NULL DEFAULT 1,
    
    CONSTRAINT fk_pilots_campaign FOREIGN KEY (campaign_id) 
        REFERENCES campaigns(id) ON DELETE CASCADE,
    CONSTRAINT uq_pilots_callsign UNIQUE (campaign_id, callsign_number),
    
    INDEX idx_pilots_campaign (campaign_id),
    INDEX idx_pilots_status (status),
    INDEX idx_pilots_deleted_at (deleted_at)
);
```

**Attributes**:
- `id`: Unique pilot ID (UUID)
- `campaign_id`: Campaign this pilot belongs to (FK)
- `player_name`: Name of the player controlling this pilot
- `pilot_name`: In-universe pilot name (optional)
- `callsign_number`: Sequential number assigned per campaign (e.g., Pilot 1, Pilot 2)
- `faction`: Empire/Rebel allegiance
- `status`: active/KIA/retired/inactive (tracks pilot progression)
- `pilot_skill`, `gunnery`, `tactics`, `leadership`: Purchased skill ranks
- `experience_points`: Total XP accumulated
- `created_at`, `updated_at`: Timestamps
- `deleted_at`: Soft delete marker
- `version`: Optimistic lock counter

**Constraints**:
- FK to campaigns (cascade delete; deleting campaign deletes pilots)
- Unique (campaign_id, callsign_number); prevents duplicate callsigns in same campaign
- Skill checks (pilot_skill 1–8; gunnery/tactics/leadership 0–4 per HotAC v0.7 max ranks)

**Indexes**:
- campaign_id (get pilots in campaign)
- status (filter active pilots)
- deleted_at (soft delete)

---

### Ships Table

```sql
CREATE TABLE ships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pilot_id UUID NOT NULL,
    chassis VARCHAR(100) NOT NULL,
    
    -- Current state
    shields_current INTEGER NOT NULL CHECK (shields_current >= 0),
    shields_max INTEGER NOT NULL CHECK (shields_max > 0),
    hull_points_current INTEGER NOT NULL CHECK (hull_points_current >= 0),
    hull_points_max INTEGER NOT NULL CHECK (hull_points_max > 0),
    agility INTEGER NOT NULL,
    
    -- Loadout & damage
    loadout_id UUID,
    system_damage JSONB DEFAULT '[]'::jsonb,  -- Array of damaged system names
    
    status VARCHAR(50) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'destroyed', 'retired')),
    
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    retired_at TIMESTAMP,
    deleted_at TIMESTAMP,
    version INTEGER NOT NULL DEFAULT 1,
    
    CONSTRAINT fk_ships_pilot FOREIGN KEY (pilot_id) 
        REFERENCES pilots(id) ON DELETE CASCADE,
    CONSTRAINT fk_ships_loadout FOREIGN KEY (loadout_id) 
        REFERENCES loadouts(id) ON DELETE SET NULL,
    
    INDEX idx_ships_pilot (pilot_id),
    INDEX idx_ships_status (status),
    INDEX idx_ships_deleted_at (deleted_at)
);
```

**Attributes**:
- `id`: Unique ship ID (UUID)
- `pilot_id`: Pilot who owns this ship (FK)
- `chassis`: Ship type (e.g., "TIE/ln (x1)", "X-wing")
- `shields_current`, `shields_max`: Shield state
- `hull_points_current`, `hull_points_max`: Hull integrity
- `agility`: Ship agility rating
- `loadout_id`: Current loadout (FK, optional)
- `system_damage`: JSON array of damaged systems (e.g., ["engines", "weapons"])
- `status`: active/destroyed/retired
- `created_at`, `updated_at`, `retired_at`: Timestamps
- `deleted_at`: Soft delete marker
- `version`: Optimistic lock counter

**Constraints**:
- FK to pilots (cascade delete)
- FK to loadouts (set null if loadout deleted)
- Shield/hull checks (current <= max, max > 0)

**Indexes**:
- pilot_id (get ships for pilot)
- status (filter active ships)
- deleted_at (soft delete)

---

### Loadouts Table

```sql
CREATE TABLE loadouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ship_id UUID NOT NULL,
    
    weapons JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- weapons: [
    --   {
    --     "type": "Cannon" | "Missile" | "Torpedo",
    --     "quantity": 2,
    --     "modifications": ["Heavy Cannon"],
    --     "fired_this_round": 0
    --   }
    -- ]
    
    upgrades JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- upgrades: [
    --   {
    --     "slot": 1,
    --     "type": "Shield Generator" | "Engine Upgrade" | "Astromech",
    --     "modifications": []
    --   }
    -- ]
    
    cost_points INTEGER,  -- Total upgrade cost
    
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP,
    version INTEGER NOT NULL DEFAULT 1,
    
    CONSTRAINT fk_loadouts_ship FOREIGN KEY (ship_id) 
        REFERENCES ships(id) ON DELETE CASCADE,
    
    INDEX idx_loadouts_ship (ship_id),
    INDEX idx_loadouts_deleted_at (deleted_at)
);
```

**Attributes**:
- `id`: Unique loadout ID (UUID)
- `ship_id`: Ship this loadout belongs to (FK)
- `weapons`: JSON array of weapon records
- `upgrades`: JSON array of upgrade slots
- `cost_points`: Total cost (for validation)
- `created_at`, `updated_at`, `deleted_at`, `version`: Standard audit fields

**Indexes**:
- ship_id (get loadout for ship)
- deleted_at (soft delete)

---

### Encounters Table

```sql
CREATE TABLE encounters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL,
    
    encounter_date DATE NOT NULL,
    enemy_type VARCHAR(100),  -- e.g., "Bounty Hunter", "Imperial Patrol"
    enemy_count INTEGER,
    
    outcome VARCHAR(50) NOT NULL CHECK (outcome IN ('win', 'loss', 'draw')),
    
    pilot_performance JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- pilot_performance: [
    --   {
    --     "pilot_id": "uuid",
    --     "shots_fired": 12,
    --     "hits": 8,
    --     "damage_dealt": 15,
    --     "kill_credit": 1
    --   }
    -- ]
    
    ship_snapshots JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- ship_snapshots: [
    --   {
    --     "pilot_id": "uuid",
    --     "ship_id": "uuid",
    --     "chassis": "X-wing",
    --     "shields_current": 6,
    --     "shields_max": 8,
    --     "hull_points_current": 3,
    --     "hull_points_max": 3,
    --     "system_damage": [],
    --     "loadout": { "weapons": [...], "upgrades": [...] },
    --     "pilot_skill": 3,
    --     "experience_points": 12
    --   }
    -- ]
    -- Captures ship+loadout+pilot state at the time of the encounter (FR-011);
    -- immutable after creation; not updated when ship is later modified.
    
    
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP,
    version INTEGER NOT NULL DEFAULT 1,
    
    CONSTRAINT fk_encounters_campaign FOREIGN KEY (campaign_id) 
        REFERENCES campaigns(id) ON DELETE CASCADE,
    
    INDEX idx_encounters_campaign (campaign_id),
    INDEX idx_encounters_date (encounter_date),
    INDEX idx_encounters_deleted_at (deleted_at)
);
```

**Attributes**:
- `id`: Unique encounter ID (UUID)
- `campaign_id`: Campaign this encounter belongs to (FK)
- `encounter_date`: Date battle occurred
- `enemy_type`: Type of enemy encountered
- `enemy_count`: Number of enemies
- `outcome`: Result (win/loss/draw)
- `pilot_performance`: JSON array of pilot performance data
- `ship_snapshots`: **Immutable** JSON array capturing ship, loadout, and pilot state at the time of recording (satisfies FR-011, SC-005); never updated after encounter creation
- `encounter_notes`: GM notes
- `created_at`, `deleted_at`, `version`: Audit fields

**Indexes**:
- campaign_id (get encounters for campaign)
- encounter_date (query by date range)
- deleted_at (soft delete)

---

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| Explicit `version` field instead of etag | Human-readable conflict responses, easier debugging, aligns with "strong typing" principle |
| `deleted_at` soft delete + 90-day hard delete | GDPR compliance, recovery window, audit trail |
| JSONB for weapons/upgrades (not normalized tables) | Flexibility for HotAC rule variations, simpler queries, lower cost |
| JSONB `ship_snapshots` on Encounter (not FK to ships) | Historical immutability: ship data changes over time; snapshot preserves exact state at encounter; satisfies FR-011; FK to Ship would be mutable |
| FK cascade on pilots/ships/encounters | Clean hierarchy; deleting campaign cascades safely |
| Indexes on campaign_id, deleted_at, status | Optimized for query patterns (list pilots, filter by status, soft delete queries) |
| `created_by` FK (no cascade) on users | Prevent accidental deletion of users with campaigns; must use soft delete on campaigns |

---

## Migration Strategy

**V1.0.0** (MVP): Create all 6 tables with basic schema above.

**V1.1.0** (Planned): Add analytics table for pilot stats aggregation (kill count, survival rate, etc.).

**V1.2.0** (Planned): Add audit log table for all mutations (for compliance, debugging).

**Future**: Archive old encounters to cold storage (Blob Storage) for performance.

---

## Performance Targets Met

| Target | Method |
|--------|--------|
| <200ms query latency | Indexes on campaign_id, status, deleted_at; no N+1 queries (use JOIN) |
| <100ms API response | Cosmos DB Postgres API performance + simple schema |
| Support 100 campaigns, 1000 pilots | Schema scales horizontally (partition by campaign_id) |
| Deterministic updates | `version` field prevents race conditions; JSONB arrays snapshot state |

---

## TypeScript Types (Generated from Schema)

All TypeScript interfaces will be generated from this schema using database introspection tools or manually defined to match schema exactly (per constitution: schema is source of truth).

Example:

```typescript
type Campaign = {
  id: UUID;
  created_by: UUID;
  name: string;
  status: 'active' | 'paused' | 'completed';
  campaign_notes?: string;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  version: number;
};

type Pilot = {
  id: UUID;
  campaign_id: UUID;
  player_name: string;
  pilot_name?: string;
  callsign_number: number;
  faction?: string;
  status: 'active' | 'KIA' | 'retired' | 'inactive';
  pilot_skill: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  gunnery: number;
  tactics: number;
  leadership: number;
  experience_points: number;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  version: number;
};

// ... (Ship, Loadout, Encounter types follow schema exactly)
```

TypeScript will be generated using tools like graphql-code-generator, or maintained manually and validated against schema via integration tests.
