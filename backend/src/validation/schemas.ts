import { z } from 'zod';

// ── Shared ──────────────────────────────────────────────────────────────────
const uuidSchema = z.string().uuid();
const versionSchema = z.number().int().positive();

// ── Campaign ─────────────────────────────────────────────────────────────────
export const createCampaignSchema = z.object({
  name: z.string().min(1).max(255),
  campaign_notes: z.string().optional(),
});

export const updateCampaignSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  status: z.enum(['active', 'paused', 'completed']).optional(),
  campaign_notes: z.string().optional(),
  version: versionSchema,
});

// ── Pilot ────────────────────────────────────────────────────────────────────
export const createPilotSchema = z.object({
  player_name: z.string().min(1).max(255),
  pilot_name: z.string().max(255).optional(),
  faction: z.string().max(50).optional(),
});

export const updatePilotSchema = z.object({
  player_name: z.string().min(1).max(255).optional(),
  pilot_name: z.string().max(255).optional(),
  faction: z.string().max(50).optional(),
  status: z.enum(['active', 'KIA', 'retired', 'inactive']).optional(),
  pilot_skill: z.number().int().min(1).max(8).optional(),
  gunnery: z.number().int().min(0).max(4).optional(),
  tactics: z.number().int().min(0).max(4).optional(),
  leadership: z.number().int().min(0).max(4).optional(),
  experience_points: z.number().int().min(0).optional(),
  version: versionSchema,
});

// ── Ship ──────────────────────────────────────────────────────────────────────
export const createShipSchema = z.object({
  chassis: z.string().min(1).max(100),
  shields_max: z.number().int().min(0).default(0),
  hull_points_max: z.number().int().min(1),
  agility: z.number().int().min(1).max(5),
});

export const updateShipSchema = z.object({
  shields_current: z.number().int().min(0).optional(),
  hull_points_current: z.number().int().min(0).optional(),
  system_damage: z.array(z.string()).optional(),
  loadout_id: uuidSchema.optional(),
  status: z.enum(['active', 'destroyed', 'retired']).optional(),
  version: versionSchema,
});

// ── Loadout ───────────────────────────────────────────────────────────────────
const weaponSchema = z.object({
  type: z.enum(['Cannon', 'Missile', 'Torpedo', 'Turret']),
  quantity: z.number().int().min(1),
  modifications: z.array(z.string()),
  fired_this_round: z.number().int().min(0).default(0),
});

const upgradeSchema = z.object({
  slot: z.number().int().min(1),
  type: z.string().min(1),
  modifications: z.array(z.string()),
});

export const createLoadoutSchema = z.object({
  weapons: z.array(weaponSchema),
  upgrades: z.array(upgradeSchema),
  cost_points: z.number().int().min(0).optional(),
});

export const updateLoadoutSchema = createLoadoutSchema.extend({ version: versionSchema });

// ── Encounter ─────────────────────────────────────────────────────────────────
const pilotPerformanceSchema = z.object({
  pilot_id: uuidSchema,
  shots_fired: z.number().int().min(0),
  hits: z.number().int().min(0),
  damage_dealt: z.number().int().min(0),
  kill_credit: z.number().int().min(0),
});

export const createEncounterSchema = z.object({
  encounter_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  enemy_type: z.string().max(100).optional(),
  enemy_count: z.number().int().min(0).optional(),
  outcome: z.enum(['win', 'loss', 'draw']),
  pilot_performance: z.array(pilotPerformanceSchema).min(1),
  encounter_notes: z.string().optional(),
});

// ── Skill Purchase ─────────────────────────────────────────────────────────────
export const purchaseSkillSchema = z.object({
  skill: z.enum(['pilot_skill', 'gunnery', 'tactics', 'leadership']),
  version: versionSchema,
});

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
export type CreatePilotInput = z.infer<typeof createPilotSchema>;
export type UpdatePilotInput = z.infer<typeof updatePilotSchema>;
export type CreateShipInput = z.infer<typeof createShipSchema>;
export type UpdateShipInput = z.infer<typeof updateShipSchema>;
export type CreateLoadoutInput = z.infer<typeof createLoadoutSchema>;
export type UpdateLoadoutInput = z.infer<typeof updateLoadoutSchema>;
export type CreateEncounterInput = z.infer<typeof createEncounterSchema>;
export type PurchaseSkillInput = z.infer<typeof purchaseSkillSchema>;
