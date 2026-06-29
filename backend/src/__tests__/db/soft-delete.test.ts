import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
}));

import { checkVersion, softDelete, softDeleteFilter } from '../../db/soft-delete.ts';

describe('soft-delete helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns filter clause unless includeDeleted=true', () => {
    expect(softDeleteFilter()).toBe('deleted_at IS NULL');
    expect(softDeleteFilter(true)).toBe('');
  });

  it('soft deletes with optional user filter', async () => {
    mockQuery.mockResolvedValueOnce({ rowCount: 1 });
    const count = await softDelete('campaigns', 'campaign-1', 'user-1');

    expect(count).toBe(1);
    expect(mockQuery).toHaveBeenCalled();
  });

  it('throws version conflict when expected version mismatches', async () => {
    mockQuery.mockResolvedValueOnce({ rowCount: 1, rows: [{ version: 4 }] });

    await expect(checkVersion('campaigns', 'campaign-1', 2)).rejects.toMatchObject({
      code: 'VERSION_CONFLICT',
      currentVersion: 4,
    });
  });
});
