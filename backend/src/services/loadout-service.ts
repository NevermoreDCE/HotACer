import { query } from '../db/client.ts';
import { checkVersion } from '../db/soft-delete.ts';
import type { Loadout } from '../types/index.ts';
import type { CreateLoadoutInput, UpdateLoadoutInput } from '../validation/schemas.ts';
import { validateLoadout } from '../validation/hotac-rules.ts';
import { randomUUID } from 'crypto';

async function assertShipExists(shipId: string): Promise<void> {
  const result = await query<{ id: string }>(
    `SELECT id FROM ships WHERE id = $1 AND deleted_at IS NULL`,
    [shipId]
  );
  if (!result.rows[0]) {
    throw Object.assign(new Error(`Referenced ship ${shipId} does not exist`), {
      code: 'FK_REFERENCE_MISSING',
      status: 422,
    });
  }
}

export async function createLoadout(shipId: string, input: CreateLoadoutInput): Promise<Loadout> {
  await assertShipExists(shipId);
  validateLoadout(input);
  const id = randomUUID();
  const result = await query<Loadout>(
    `INSERT INTO loadouts (id, ship_id, weapons, upgrades, cost_points)
     VALUES ($1, $2, $3::jsonb, $4::jsonb, $5)
     RETURNING *`,
    [id, shipId, JSON.stringify(input.weapons), JSON.stringify(input.upgrades), input.cost_points ?? null]
  );
  // Link loadout to ship
  await query(`UPDATE ships SET loadout_id = $1, updated_at = NOW() WHERE id = $2`, [id, shipId]);
  const row = result.rows[0];
  if (!row) throw new Error('Insert failed');
  return row;
}

export async function updateLoadout(
  id: string,
  shipId: string,
  input: UpdateLoadoutInput
): Promise<Loadout> {
  await assertShipExists(shipId);
  validateLoadout(input);
  await checkVersion('loadouts', id, input.version);
  const result = await query<Loadout>(
    `UPDATE loadouts SET weapons = $1::jsonb, upgrades = $2::jsonb, cost_points = $3,
     version = version + 1, updated_at = NOW()
     WHERE id = $4 AND ship_id = $5 AND deleted_at IS NULL
     RETURNING *`,
    [JSON.stringify(input.weapons), JSON.stringify(input.upgrades), input.cost_points ?? null, id, shipId]
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Loadout not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function getLoadout(shipId: string): Promise<Loadout | null> {
  const result = await query<Loadout>(
    `SELECT l.* FROM loadouts l
     JOIN ships s ON s.loadout_id = l.id
     WHERE s.id = $1 AND l.deleted_at IS NULL`,
    [shipId]
  );
  return result.rows[0] ?? null;
}
