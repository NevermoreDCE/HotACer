import { query } from './client.ts';

/**
 * Builds a WHERE clause fragment for soft-delete filtering.
 * Returns `deleted_at IS NULL` by default.
 * Pass includeDeleted=true only for admin/recovery endpoints.
 */
export function softDeleteFilter(includeDeleted = false): string {
  return includeDeleted ? '' : 'deleted_at IS NULL';
}

/**
 * Soft-deletes a record by setting deleted_at = NOW().
 * Returns the number of rows affected.
 */
export async function softDelete(
  table: string,
  id: string,
  userId?: string
): Promise<number> {
  const params: unknown[] = [id];
  let sql = `UPDATE ${table} SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL`;
  if (userId) {
    sql += ` AND created_by = $2`;
    params.push(userId);
  }
  const result = await query(sql, params);
  return result.rowCount ?? 0;
}

/**
 * Checks optimistic locking version before update.
 * Throws a VersionConflictError if versions don't match.
 */
export async function checkVersion(
  table: string,
  id: string,
  expectedVersion: number
): Promise<void> {
  const result = await query<{ version: number }>(
    `SELECT version FROM ${table} WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );
  if (result.rowCount === 0) {
    throw Object.assign(new Error('Not found'), { code: 'NOT_FOUND' });
  }
  const row = result.rows[0];
  if (!row || row.version !== expectedVersion) {
    throw Object.assign(
      new Error(`Version conflict: expected ${expectedVersion}, got ${row?.version}`),
      { code: 'VERSION_CONFLICT', currentVersion: row?.version }
    );
  }
}
