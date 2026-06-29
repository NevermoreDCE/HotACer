import type { InvocationContext, Timer } from '@azure/functions';
import { query } from '../db/client.ts';

const TABLES_IN_DELETE_ORDER = ['encounters', 'loadouts', 'ships', 'pilots', 'campaigns'];

async function hardDeleteTable(tableName: string): Promise<number> {
  const result = await query(
    `DELETE FROM ${tableName}
     WHERE deleted_at IS NOT NULL
       AND deleted_at < NOW() - INTERVAL '90 days'`
  );
  return result.rowCount ?? 0;
}

export default async function hardDeleteScheduled(
  _timer: Timer,
  context: InvocationContext
): Promise<void> {
  let totalDeleted = 0;

  for (const tableName of TABLES_IN_DELETE_ORDER) {
    const deleted = await hardDeleteTable(tableName);
    totalDeleted += deleted;
    if (deleted > 0) {
      context.log(`Hard-deleted ${deleted} rows from ${tableName}`);
    }
  }

  context.log(`Hard-delete scheduled run complete. Total rows deleted: ${totalDeleted}`);
}
