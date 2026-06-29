import { describe, expect, it, vi } from 'vitest';
import { logAuditEvent } from '../../middleware/audit-logger.ts';
import { withResponseTiming } from '../../middleware/metrics.ts';
import { logQuery } from '../../middleware/query-logger.ts';
import { createInvocationContext } from '../setup.ts';

describe('observability middleware utilities', () => {
  it('logs query info for normal query', () => {
    const context = createInvocationContext();
    const debugSpy = vi.spyOn(context, 'debug');

    logQuery(context, {
      sql: 'SELECT * FROM campaigns WHERE id = $1',
      paramsCount: 1,
      durationMs: 10,
      rowCount: 1,
    });

    expect(debugSpy).toHaveBeenCalled();
  });

  it('logs warning for slow query', () => {
    const context = createInvocationContext();
    const warnSpy = vi.spyOn(context, 'warn');
    process.env['SLOW_QUERY_THRESHOLD_MS'] = '5';

    logQuery(context, {
      sql: 'SELECT * FROM encounters',
      paramsCount: 0,
      durationMs: 25,
    });

    expect(warnSpy).toHaveBeenCalled();
  });

  it('captures response timing for successful handlers', async () => {
    const request = { method: 'GET', url: 'http://localhost/test' } as unknown as import('@azure/functions').HttpRequest;
    const context = createInvocationContext();
    const logSpy = vi.spyOn(context, 'log');

    const response = await withResponseTiming(request, context, async () => ({ status: 200, jsonBody: { ok: true } }));

    expect(response.status).toBe(200);
    expect(logSpy).toHaveBeenCalled();
  });

  it('logs audit events with context', () => {
    const context = createInvocationContext();
    const logSpy = vi.spyOn(context, 'log');

    logAuditEvent(context, {
      action: 'update',
      resource: 'campaign',
      resourceId: 'campaign-1',
      userId: 'test-user-1',
    });

    expect(logSpy).toHaveBeenCalled();
  });
});
