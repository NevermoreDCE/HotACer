import { query } from '../db/client.ts';
import { softDelete, checkVersion } from '../db/soft-delete.ts';
import type { Ship, ShipStatus, PaginatedResult } from '../types/index.ts';
import type { CreateShipInput, UpdateShipInput } from '../validation/schemas.ts';
import { randomUUID } from 'crypto';

export async function createShip(pilotId: string, input: CreateShipInput): Promise<Ship> {
  const id = randomUUID();
  const result = await query<Ship>(
    `INSERT INTO ships (id, pilot_id, chassis, shields_current, shields_max, hull_points_current, hull_points_max, agility)
     VALUES ($1, $2, $3, $4, $4, $5, $5, $6)
     RETURNING *`,
    [id, pilotId, input.chassis, input.shields_max, input.hull_points_max, input.agility]
  );
  const row = result.rows[0];
  if (!row) throw new Error('Insert failed');
  return row;
}

export async function getShip(id: string, pilotId: string): Promise<Ship> {
  const result = await query<Ship>(
    `SELECT * FROM ships WHERE id = $1 AND pilot_id = $2 AND deleted_at IS NULL`,
    [id, pilotId]
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Ship not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function listShips(
  pilotId: string,
  opts: { status?: ShipStatus; includeDeleted?: boolean }
): Promise<PaginatedResult<Ship>> {
  const params: unknown[] = [pilotId];
  let where = `pilot_id = $1 AND ${opts.includeDeleted ? 'TRUE' : 'deleted_at IS NULL'}`;
  if (opts.status) {
    params.push(opts.status);
    where += ` AND status = $${params.length}`;
  }
  const data = await query<Ship>(`SELECT * FROM ships WHERE ${where} ORDER BY created_at ASC`, params);
  return { items: data.rows, total: data.rowCount ?? 0, limit: 200, offset: 0 };
}

export async function updateShip(
  id: string,
  pilotId: string,
  input: UpdateShipInput
): Promise<Ship> {
  await checkVersion('ships', id, input.version);
  const sets: string[] = [];
  const params: unknown[] = [];
  const fields = ['shields_current', 'hull_points_current', 'system_damage', 'loadout_id', 'status'] as const;
  for (const field of fields) {
    if (input[field] !== undefined) {
      const val = field === 'system_damage' ? JSON.stringify(input[field]) : input[field];
      params.push(val);
      sets.push(`${field} = $${params.length}`);
    }
  }
  if (input.status === 'retired') {
    sets.push(`retired_at = NOW()`);
  }
  sets.push(`version = version + 1`, `updated_at = NOW()`);
  params.push(id, pilotId);
  const result = await query<Ship>(
    `UPDATE ships SET ${sets.join(', ')} WHERE id = $${params.length - 1} AND pilot_id = $${params.length} AND deleted_at IS NULL RETURNING *`,
    params
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Ship not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function deleteShip(id: string, pilotId: string): Promise<void> {
  await query(
    `UPDATE loadouts SET deleted_at = NOW(), updated_at = NOW() WHERE ship_id = $1 AND deleted_at IS NULL`,
    [id]
  );
  const count = await softDelete('ships', id);
  if (count === 0) throw Object.assign(new Error('Ship not found'), { code: 'NOT_FOUND' });
  void pilotId; // pilotId used for RLS validation at API layer
}
