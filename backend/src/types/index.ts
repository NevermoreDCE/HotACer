// Shared entity types generated from data-model.md
// Schema is the single source of truth (Constitution Principle III)

export type UUID = string;

export type CampaignStatus = 'active' | 'paused' | 'completed';
export type PilotStatus = 'active' | 'KIA' | 'retired' | 'inactive';
export type ShipStatus = 'active' | 'destroyed' | 'retired';
export type EncounterOutcome = 'win' | 'loss' | 'draw';

export interface Campaign {
  id: UUID;
  created_by: UUID;
  name: string;
  status: CampaignStatus;
  campaign_notes?: string;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  version: number;
}

export interface Pilot {
  id: UUID;
  campaign_id: UUID;
  player_name: string;
  pilot_name?: string;
  callsign_number: number;
  faction?: string;
  status: PilotStatus;
  pilot_skill: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  gunnery: 0 | 1 | 2 | 3 | 4;
  tactics: 0 | 1 | 2 | 3 | 4;
  leadership: 0 | 1 | 2 | 3 | 4;
  experience_points: number;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  version: number;
}

export interface Weapon {
  type: 'Cannon' | 'Missile' | 'Torpedo' | 'Turret';
  quantity: number;
  modifications: string[];
  fired_this_round: number;
}

export interface Upgrade {
  slot: number;
  type: string;
  modifications: string[];
}

export interface Loadout {
  id: UUID;
  ship_id: UUID;
  weapons: Weapon[];
  upgrades: Upgrade[];
  cost_points?: number;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  version: number;
}

export interface Ship {
  id: UUID;
  pilot_id: UUID;
  chassis: string;
  shields_current: number;
  shields_max: number;
  hull_points_current: number;
  hull_points_max: number;
  agility: number;
  loadout_id?: UUID;
  system_damage: string[];
  status: ShipStatus;
  created_at: Date;
  updated_at: Date;
  retired_at?: Date;
  deleted_at?: Date;
  version: number;
}

export interface PilotPerformance {
  pilot_id: UUID;
  shots_fired: number;
  hits: number;
  damage_dealt: number;
  kill_credit: number;
}

export interface ShipSnapshot {
  pilot_id: UUID;
  ship_id: UUID;
  chassis: string;
  shields_current: number;
  shields_max: number;
  hull_points_current: number;
  hull_points_max: number;
  system_damage: string[];
  loadout: Pick<Loadout, 'weapons' | 'upgrades'>;
  pilot_skill: number;
  experience_points: number;
}

export interface Encounter {
  id: UUID;
  campaign_id: UUID;
  encounter_date: string;
  enemy_type?: string;
  enemy_count?: number;
  outcome: EncounterOutcome;
  pilot_performance: PilotPerformance[];
  ship_snapshots: ShipSnapshot[];
  encounter_notes?: string;
  created_at: Date;
  deleted_at?: Date;
  version: number;
}

// API response wrappers
export interface ApiError {
  error: string;
  message: string;
  current_version?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
