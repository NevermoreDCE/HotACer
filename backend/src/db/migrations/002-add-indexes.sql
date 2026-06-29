-- Performance indexes for HotAC Core Data Models

CREATE INDEX IF NOT EXISTS idx_campaigns_created_by_status_deleted
  ON campaigns (created_by, status, deleted_at);

CREATE INDEX IF NOT EXISTS idx_pilots_campaign_status_deleted
  ON pilots (campaign_id, status, deleted_at);

CREATE INDEX IF NOT EXISTS idx_ships_pilot_status_deleted
  ON ships (pilot_id, status, deleted_at);

CREATE INDEX IF NOT EXISTS idx_loadouts_ship_deleted
  ON loadouts (ship_id, deleted_at);

CREATE INDEX IF NOT EXISTS idx_encounters_campaign_outcome_deleted
  ON encounters (campaign_id, outcome, deleted_at);

CREATE INDEX IF NOT EXISTS idx_encounters_campaign_date_deleted
  ON encounters (campaign_id, encounter_date, deleted_at);
