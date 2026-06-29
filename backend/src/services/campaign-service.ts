import { query, withTransaction } from '../db/client.ts';
import { softDelete, checkVersion } from '../db/soft-delete.ts';
import type { Campaign, CampaignStatus, PaginatedResult } from '../types/index.ts';
import type { CreateCampaignInput, UpdateCampaignInput } from '../validation/schemas.ts';
import { randomUUID } from 'crypto';

export async function createCampaign(
  input: CreateCampaignInput,
  userId: string
): Promise<Campaign> {
  const id = randomUUID();
  const result = await query<Campaign>(
    `INSERT INTO campaigns (id, created_by, name, campaign_notes)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [id, userId, input.name, input.campaign_notes ?? null]
  );
  const row = result.rows[0];
  if (!row) throw new Error('Insert failed');
  return row;
}

export async function getCampaign(id: string, userId: string): Promise<Campaign> {
  const result = await query<Campaign>(
    `SELECT * FROM campaigns WHERE id = $1 AND created_by = $2 AND deleted_at IS NULL`,
    [id, userId]
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Campaign not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function getCampaignById(
  id: string,
  userId: string,
  options?: { includeDeleted?: boolean }
): Promise<Campaign> {
  const whereDeleted = options?.includeDeleted ? 'TRUE' : 'deleted_at IS NULL';
  const result = await query<Campaign>(
    `SELECT * FROM campaigns WHERE id = $1 AND created_by = $2 AND ${whereDeleted}`,
    [id, userId]
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Campaign not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function listCampaigns(
  userId: string,
  opts: { status?: CampaignStatus; limit?: number; offset?: number; includeDeleted?: boolean }
): Promise<PaginatedResult<Campaign>> {
  const limit = Math.min(opts.limit ?? 20, 100);
  const offset = opts.offset ?? 0;
  const params: unknown[] = [userId, limit, offset];
  let where = `created_by = $1 AND ${opts.includeDeleted ? 'TRUE' : 'deleted_at IS NULL'}`;
  if (opts.status) {
    params.push(opts.status);
    where += ` AND status = $${params.length}`;
  }
  const [dataResult, countResult] = await Promise.all([
    query<Campaign>(`SELECT * FROM campaigns WHERE ${where} ORDER BY created_at DESC LIMIT $2 OFFSET $3`, params),
    query<{ count: string }>(`SELECT COUNT(*) FROM campaigns WHERE ${where}`, params.slice(0, -2 + (opts.status ? 0 : 2)).concat(params.slice(opts.status ? 3 : 1, opts.status ? params.length : 1))),
  ]);
  return { items: dataResult.rows, total: parseInt(countResult.rows[0]?.count ?? '0'), limit, offset };
}

export async function updateCampaign(
  id: string,
  input: UpdateCampaignInput,
  userId: string
): Promise<Campaign> {
  await checkVersion('campaigns', id, input.version);
  const sets: string[] = [];
  const params: unknown[] = [];
  if (input.name !== undefined) { params.push(input.name); sets.push(`name = $${params.length}`); }
  if (input.status !== undefined) { params.push(input.status); sets.push(`status = $${params.length}`); }
  if (input.campaign_notes !== undefined) { params.push(input.campaign_notes); sets.push(`campaign_notes = $${params.length}`); }
  sets.push(`version = version + 1`, `updated_at = NOW()`);
  params.push(id, userId);
  const result = await query<Campaign>(
    `UPDATE campaigns SET ${sets.join(', ')} WHERE id = $${params.length - 1} AND created_by = $${params.length} AND deleted_at IS NULL RETURNING *`,
    params
  );
  const row = result.rows[0];
  if (!row) throw Object.assign(new Error('Campaign not found'), { code: 'NOT_FOUND' });
  return row;
}

export async function deleteCampaign(id: string, userId: string): Promise<void> {
  await withTransaction(async (client) => {
    // Cascade soft-delete: campaign → pilots → ships → encounters
    await client.query(
      `UPDATE encounters SET deleted_at = NOW() WHERE campaign_id = $1 AND deleted_at IS NULL`,
      [id]
    );
    await client.query(
      `UPDATE loadouts l SET deleted_at = NOW(), updated_at = NOW()
       FROM ships s
       JOIN pilots p ON p.id = s.pilot_id
       WHERE l.ship_id = s.id AND p.campaign_id = $1 AND l.deleted_at IS NULL`,
      [id]
    );
    await client.query(
      `UPDATE ships s SET deleted_at = NOW(), updated_at = NOW()
       FROM pilots p WHERE s.pilot_id = p.id AND p.campaign_id = $1 AND s.deleted_at IS NULL`,
      [id]
    );
    await client.query(
      `UPDATE pilots SET deleted_at = NOW(), updated_at = NOW() WHERE campaign_id = $1 AND deleted_at IS NULL`,
      [id]
    );
    const count = await softDelete('campaigns', id, userId);
    if (count === 0) throw Object.assign(new Error('Campaign not found'), { code: 'NOT_FOUND' });
  });
}
