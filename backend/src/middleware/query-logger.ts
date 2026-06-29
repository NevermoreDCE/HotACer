import type { InvocationContext } from '@azure/functions';

export interface QueryLogDetails {
  sql: string;
  paramsCount: number;
  durationMs: number;
  rowCount?: number;
}

export function logQuery(context: InvocationContext, details: QueryLogDetails): void {
  const thresholdMs = Number(process.env['SLOW_QUERY_THRESHOLD_MS'] ?? '200');
  const payload = {
    sqlPreview: details.sql.slice(0, 120),
    paramsCount: details.paramsCount,
    durationMs: details.durationMs,
    rowCount: details.rowCount ?? 0,
  };

  if (details.durationMs >= thresholdMs) {
    context.warn('Slow query detected', payload);
    return;
  }

  context.debug('Query executed', payload);
}
