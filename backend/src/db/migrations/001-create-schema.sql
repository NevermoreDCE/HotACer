-- Migration V1.0.0: Initial schema creation
-- All tables include: id (UUID PK), version (optimistic lock), deleted_at (soft delete)

-- Users (populated from Azure AD B2C tokens)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Campaigns
CREATE TABLE IF NOT EXISTS campaigns (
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
        REFERENCES users(id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS idx_campaigns_created_by ON campaigns(created_by);
CREATE INDEX IF NOT EXISTS idx_campaigns_deleted_at ON campaigns(deleted_at);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);

-- Pilots
CREATE TABLE IF NOT EXISTS pilots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL,
    player_name VARCHAR(255) NOT NULL,
    pilot_name VARCHAR(255),
    callsign_number INTEGER NOT NULL,
    faction VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'KIA', 'retired', 'inactive')),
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
    CONSTRAINT uq_pilots_callsign UNIQUE (campaign_id, callsign_number)
);
CREATE INDEX IF NOT EXISTS idx_pilots_campaign ON pilots(campaign_id);
CREATE INDEX IF NOT EXISTS idx_pilots_status ON pilots(status);
CREATE INDEX IF NOT EXISTS idx_pilots_deleted_at ON pilots(deleted_at);

-- Loadouts (defined before ships due to FK)
CREATE TABLE IF NOT EXISTS loadouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ship_id UUID NOT NULL,
    weapons JSONB NOT NULL DEFAULT '[]'::jsonb,
    upgrades JSONB NOT NULL DEFAULT '[]'::jsonb,
    cost_points INTEGER,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP,
    version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_loadouts_ship ON loadouts(ship_id);
CREATE INDEX IF NOT EXISTS idx_loadouts_deleted_at ON loadouts(deleted_at);

-- Ships
CREATE TABLE IF NOT EXISTS ships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pilot_id UUID NOT NULL,
    chassis VARCHAR(100) NOT NULL,
    shields_current INTEGER NOT NULL DEFAULT 0 CHECK (shields_current >= 0),
    shields_max INTEGER NOT NULL DEFAULT 0 CHECK (shields_max >= 0),
    hull_points_current INTEGER NOT NULL DEFAULT 1 CHECK (hull_points_current >= 0),
    hull_points_max INTEGER NOT NULL DEFAULT 1 CHECK (hull_points_max > 0),
    agility INTEGER NOT NULL DEFAULT 1,
    loadout_id UUID,
    system_damage JSONB DEFAULT '[]'::jsonb,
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
        REFERENCES loadouts(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_ships_pilot ON ships(pilot_id);
CREATE INDEX IF NOT EXISTS idx_ships_status ON ships(status);
CREATE INDEX IF NOT EXISTS idx_ships_deleted_at ON ships(deleted_at);

-- Add FK from loadouts to ships (after both tables exist)
ALTER TABLE loadouts
    ADD CONSTRAINT fk_loadouts_ship FOREIGN KEY (ship_id)
        REFERENCES ships(id) ON DELETE CASCADE;

-- Encounters
CREATE TABLE IF NOT EXISTS encounters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL,
    encounter_date DATE NOT NULL,
    enemy_type VARCHAR(100),
    enemy_count INTEGER,
    outcome VARCHAR(50) NOT NULL CHECK (outcome IN ('win', 'loss', 'draw')),
    pilot_performance JSONB NOT NULL DEFAULT '[]'::jsonb,
    ship_snapshots JSONB NOT NULL DEFAULT '[]'::jsonb,
    encounter_notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP,
    version INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT fk_encounters_campaign FOREIGN KEY (campaign_id)
        REFERENCES campaigns(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_encounters_campaign ON encounters(campaign_id);
CREATE INDEX IF NOT EXISTS idx_encounters_date ON encounters(encounter_date);
CREATE INDEX IF NOT EXISTS idx_encounters_deleted_at ON encounters(deleted_at);
