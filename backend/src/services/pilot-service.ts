import { query } from '../db/client.ts';
import { softDelete, checkVersion } from '../db/soft-delete.ts';
import type { Pilot, PilotStatus, PaginatedResult } from '../types/index.ts';
import type { CreatePilotInput, UpdatePilotInput } from '../validation/schemas.ts';
import { randomUUID } from 'crypto';

async function nextCallsign(campaignId: string): Promise<number> {
  const result = await query<{ max: number | null }>(
    `SELECT MAX(callsign_number) as max FROM pilots WHERE campaign_id = $1`,
    [campaignId]
  );
  return (result.rows[0]?.max ?? 0) + 1;
}

export async function addPilot(
  campaignId: string,
  input: CreatePilotInput,
  _userId: string
): Promise<Pilot> {
  const id = randomUUID();
  const callsign = await nextCallsign(campaignId);
  const result = await query<Pilot>(
    `INSERT INTO pilots (id, campaign_id, player_name, pilot_name, callsign_number, faction)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, campaignId, input.player_name, input.pilot_name ?? null, callsign, input.faction ?? null]
  );
  const row = result.rows[0];
  if (!row) throw new Error('Insert failed');
  return row;
}

export async function getPilot(id: string, campaignId: string): Promise<Pilot> {
  const result = await query<Pilot>(
    `SELECT p.* FROM pilots p
     JOIN campaigns c ON c.id = p.campaign_id
     WHERE p.id = $1 AND p.campaign_id = $2 AND p.deleted_at IS NULL`,
    [id, campaignId]
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Pilot not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function listPilots(
  campaignId: string,
  opts: { status?: PilotStatus; includeDeleted?: boolean; limit?: number; offset?: number }
): Promise<PaginatedResult<Pilot>> {
  const limit = Math.min(opts.limit ?? 50, 200);
  const offset = opts.offset ?? 0;
  const params: unknown[] = [campaignId, limit, offset];
  let where = `campaign_id = $1 AND ${opts.includeDeleted ? 'TRUE' : 'deleted_at IS NULL'}`;
  if (opts.status) {
    params.push(opts.status);
    where += ` AND status = $${params.length}`;
  }
  const data = await query<Pilot>(
    `SELECT * FROM pilots WHERE ${where} ORDER BY callsign_number ASC LIMIT $2 OFFSET $3`,
    params
  );
  const count = await query<{ count: string }>(
    `SELECT COUNT(*) FROM pilots WHERE ${where}`,
    [campaignId, ...(opts.status ? [opts.status] : [])]
  );
  return { items: data.rows, total: parseInt(count.rows[0]?.count ?? '0'), limit, offset };
}

export async function updatePilot(
  id: string,
  campaignId: string,
  input: UpdatePilotInput
): Promise<Pilot> {
  await checkVersion('pilots', id, input.version);
  const sets: string[] = [];
  const params: unknown[] = [];
  const fields = ['player_name', 'pilot_name', 'faction', 'status', 'pilot_skill', 'gunnery', 'tactics', 'leadership', 'experience_points'] as const;
  for (const field of fields) {
    if (input[field] !== undefined) {
      params.push(input[field]);
      sets.push(`${field} = $${params.length}`);
    }
  }
  sets.push(`version = version + 1`, `updated_at = NOW()`);
  params.push(id, campaignId);
  const result = await query<Pilot>(
    `UPDATE pilots SET ${sets.join(', ')} WHERE id = $${params.length - 1} AND campaign_id = $${params.length} AND deleted_at IS NULL RETURNING *`,
    params
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Pilot not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function deletePilot(id: string, campaignId: string): Promise<void> {
  // Soft-delete dependent loadouts and ships; encounters remain immutable history.
  await query(
    `UPDATE loadouts l SET deleted_at = NOW(), updated_at = NOW()
     FROM ships s
     WHERE l.ship_id = s.id AND s.pilot_id = $1 AND l.deleted_at IS NULL`,
    [id]
  );
  await query(
    `UPDATE ships SET deleted_at = NOW(), updated_at = NOW() WHERE pilot_id = $1 AND deleted_at IS NULL`,
    [id]
  );
  const count = await query(
    `UPDATE pilots SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND campaign_id = $2 AND deleted_at IS NULL`,
    [id, campaignId]
  );
  if ((count.rowCount ?? 0) === 0) {
    throw Object.assign(new Error('Pilot not found'), { code: 'NOT_FOUND' });
  }
}

/** Purchase a skill rank using XP (HotAC v0.7 rules) */
export async function purchaseSkill(
  pilotId: string,
  campaignId: string,
  skill: 'pilot_skill' | 'gunnery' | 'tactics' | 'leadership',
  version: number
): Promise<Pilot> {
  const pilot = await getPilot(pilotId, campaignId);
  const maxValues = { pilot_skill: 8, gunnery: 4, tactics: 4, leadership: 4 };
  const xpCosts = { pilot_skill: 2, gunnery: 1, tactics: 1, leadership: 1 };
  const current = pilot[skill] as number;
  const max = maxValues[skill];
  const cost = xpCosts[skill];
  if (current >= max) {
    throw Object.assign(new Error(`${skill} is already at maximum (${max})`), { code: 'VALIDATION' });
  }
  if (pilot.experience_points < cost) {
    throw Object.assign(new Error(`Insufficient XP: need ${cost}, have ${pilot.experience_points}`), { code: 'VALIDATION' });
  }
  return updatePilot(pilotId, campaignId, {
    [skill]: current + 1,
    experience_points: pilot.experience_points - cost,
    version,
  } as UpdatePilotInput);
}
