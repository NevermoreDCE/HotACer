import { query } from '../db/client.ts';
import type { Encounter, EncounterOutcome, PaginatedResult, ShipSnapshot } from '../types/index.ts';
import type { CreateEncounterInput } from '../validation/schemas.ts';
import { randomUUID } from 'crypto';

export interface EncounterPerformanceMetrics {
  totalKills: number;
  totalDamage: number;
  averageAccuracy: number;
}

export function calculatePerformanceMetrics(
  pilotPerformance: Array<{
    shots_fired: number;
    hits: number;
    damage_dealt: number;
    kill_credit: number;
  }>
): EncounterPerformanceMetrics {
  const totals = pilotPerformance.reduce(
    (acc, item) => {
      acc.shots += item.shots_fired;
      acc.hits += item.hits;
      acc.totalDamage += item.damage_dealt;
      acc.totalKills += item.kill_credit;
      return acc;
    },
    { shots: 0, hits: 0, totalDamage: 0, totalKills: 0 }
  );

  return {
    totalKills: totals.totalKills,
    totalDamage: totals.totalDamage,
    averageAccuracy: totals.shots > 0 ? Math.round((totals.hits / totals.shots) * 100) : 0,
  };
}

/** Build ship snapshots for all pilots in the encounter (FR-011) */
async function buildShipSnapshots(pilotIds: string[]): Promise<ShipSnapshot[]> {
  if (pilotIds.length === 0) return [];
  const result = await query<{
    pilot_id: string;
    ship_id: string;
    chassis: string;
    shields_current: number;
    shields_max: number;
    hull_points_current: number;
    hull_points_max: number;
    system_damage: string[];
    weapons: unknown;
    upgrades: unknown;
    pilot_skill: number;
    experience_points: number;
  }>(
    `SELECT
       p.id as pilot_id, s.id as ship_id, s.chassis,
       s.shields_current, s.shields_max,
       s.hull_points_current, s.hull_points_max,
       s.system_damage,
       COALESCE(l.weapons, '[]'::jsonb) as weapons,
       COALESCE(l.upgrades, '[]'::jsonb) as upgrades,
       p.pilot_skill, p.experience_points
     FROM pilots p
     JOIN ships s ON s.pilot_id = p.id AND s.status = 'active' AND s.deleted_at IS NULL
     LEFT JOIN loadouts l ON l.id = s.loadout_id AND l.deleted_at IS NULL
     WHERE p.id = ANY($1) AND p.deleted_at IS NULL`,
    [pilotIds]
  );
  return result.rows.map(row => ({
    pilot_id: row.pilot_id,
    ship_id: row.ship_id,
    chassis: row.chassis,
    shields_current: row.shields_current,
    shields_max: row.shields_max,
    hull_points_current: row.hull_points_current,
    hull_points_max: row.hull_points_max,
    system_damage: row.system_damage ?? [],
    loadout: { weapons: (row.weapons as ShipSnapshot['loadout']['weapons']), upgrades: (row.upgrades as ShipSnapshot['loadout']['upgrades']) },
    pilot_skill: row.pilot_skill,
    experience_points: row.experience_points,
  }));
}

async function assertEncounterReferences(campaignId: string, pilotIds: string[]): Promise<void> {
  const campaignResult = await query<{ id: string }>(
    `SELECT id FROM campaigns WHERE id = $1 AND deleted_at IS NULL`,
    [campaignId]
  );
  if (!campaignResult.rows[0]) {
    throw Object.assign(new Error(`Campaign ${campaignId} does not exist`), {
      code: 'FK_REFERENCE_MISSING',
      status: 422,
    });
  }

  if (pilotIds.length > 0) {
    const pilotResult = await query<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM pilots
       WHERE campaign_id = $1 AND id = ANY($2) AND deleted_at IS NULL`,
      [campaignId, pilotIds]
    );
    const validCount = parseInt(pilotResult.rows[0]?.count ?? '0', 10);
    if (validCount !== pilotIds.length) {
      throw Object.assign(new Error('One or more pilot references are invalid for this campaign'), {
        code: 'FK_REFERENCE_MISSING',
        status: 422,
      });
    }
  }
}

export async function recordEncounter(
  campaignId: string,
  input: CreateEncounterInput
): Promise<Encounter> {
  const id = randomUUID();
  const pilotIds = input.pilot_performance.map(p => p.pilot_id);
  await assertEncounterReferences(campaignId, pilotIds);
  const snapshots = await buildShipSnapshots(pilotIds);

  const result = await query<Encounter>(
    `INSERT INTO encounters
       (id, campaign_id, encounter_date, enemy_type, enemy_count, outcome, pilot_performance, ship_snapshots, encounter_notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9)
     RETURNING *`,
    [
      id, campaignId, input.encounter_date, input.enemy_type ?? null,
      input.enemy_count ?? null, input.outcome,
      JSON.stringify(input.pilot_performance), JSON.stringify(snapshots),
      input.encounter_notes ?? null,
    ]
  );
  const row = result.rows[0];
  if (!row) throw new Error('Insert failed');
  return row;
}

export async function getEncounter(id: string, campaignId: string): Promise<Encounter> {
  const result = await query<Encounter>(
    `SELECT * FROM encounters WHERE id = $1 AND campaign_id = $2 AND deleted_at IS NULL`,
    [id, campaignId]
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Encounter not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function listEncounters(
  campaignId: string,
  opts: { startDate?: string; endDate?: string; enemyType?: string; outcome?: EncounterOutcome; limit?: number; offset?: number }
): Promise<PaginatedResult<Encounter>> {
  const limit = Math.min(opts.limit ?? 50, 200);
  const offset = opts.offset ?? 0;
  const params: unknown[] = [campaignId, limit, offset];
  const conditions: string[] = ['campaign_id = $1', 'deleted_at IS NULL'];
  if (opts.startDate) { params.push(opts.startDate); conditions.push(`encounter_date >= $${params.length}`); }
  if (opts.endDate) { params.push(opts.endDate); conditions.push(`encounter_date <= $${params.length}`); }
  if (opts.enemyType) { params.push(opts.enemyType); conditions.push(`enemy_type = $${params.length}`); }
  if (opts.outcome) { params.push(opts.outcome); conditions.push(`outcome = $${params.length}`); }
  const where = conditions.join(' AND ');
  const data = await query<Encounter>(
    `SELECT * FROM encounters WHERE ${where} ORDER BY encounter_date DESC LIMIT $2 OFFSET $3`,
    params
  );
  const count = await query<{ count: string }>(
    `SELECT COUNT(*) FROM encounters WHERE ${where}`,
    [campaignId, ...params.slice(3)]
  );
  return { items: data.rows, total: parseInt(count.rows[0]?.count ?? '0'), limit, offset };
}

export async function getPilotStatistics(pilotId: string): Promise<{
  total_encounters: number;
  wins: number;
  losses: number;
  draws: number;
  total_kills: number;
  total_damage: number;
  survival_rate: number;
}> {
  const result = await query<{
    total_encounters: string;
    wins: string;
    losses: string;
    draws: string;
    total_kills: string;
    total_damage: string;
  }>(
    `SELECT
       COUNT(*) as total_encounters,
       COUNT(*) FILTER (WHERE outcome = 'win') as wins,
       COUNT(*) FILTER (WHERE outcome = 'loss') as losses,
       COUNT(*) FILTER (WHERE outcome = 'draw') as draws,
       COALESCE(SUM((perf->>'kill_credit')::int), 0) as total_kills,
       COALESCE(SUM((perf->>'damage_dealt')::int), 0) as total_damage
     FROM encounters e,
          jsonb_array_elements(pilot_performance) perf
     WHERE perf->>'pilot_id' = $1 AND e.deleted_at IS NULL`,
    [pilotId]
  );
  const row = result.rows[0];
  const total = parseInt(row?.total_encounters ?? '0');
  const wins = parseInt(row?.wins ?? '0');
  const metrics = calculatePerformanceMetrics([
    {
      shots_fired: 1,
      hits: 1,
      damage_dealt: parseInt(row?.total_damage ?? '0'),
      kill_credit: parseInt(row?.total_kills ?? '0'),
    },
  ]);
  return {
    total_encounters: total,
    wins,
    losses: parseInt(row?.losses ?? '0'),
    draws: parseInt(row?.draws ?? '0'),
    total_kills: metrics.totalKills,
    total_damage: metrics.totalDamage,
    survival_rate: total > 0 ? Math.round((wins / total) * 100) : 0,
  };
}
