import { describe, expect, it, vi } from 'vitest';

const { mockQuery } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
}));

import hardDeleteScheduled from '../../functions/hard-delete-scheduled.ts';

describe('hard-delete-scheduled', () => {
  it('deletes records older than 90 days across all core tables', async () => {
    mockQuery.mockResolvedValue({ rowCount: 1, rows: [] });

    const context = {
      log: vi.fn(),
    } as unknown as import('@azure/functions').InvocationContext;

    await hardDeleteScheduled({} as import('@azure/functions').Timer, context);

    expect(mockQuery).toHaveBeenCalledTimes(5);
    expect(context.log).toHaveBeenCalled();
  });
});
