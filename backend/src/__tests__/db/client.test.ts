import type pg from 'pg';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockClientQuery, mockClientRelease, mockConnect } = vi.hoisted(() => ({
  mockClientQuery: vi.fn(),
  mockClientRelease: vi.fn(),
  mockConnect: vi.fn(),
}));

vi.mock('../../db/connection.ts', () => ({
  getPool: () => ({
    connect: mockConnect,
  }),
}));

import { query, withTransaction } from '../../db/client.ts';

describe('db client helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConnect.mockResolvedValue({
      query: mockClientQuery,
      release: mockClientRelease,
    } as unknown as pg.PoolClient);
  });

  it('runs query and returns result rows', async () => {
    mockClientQuery.mockResolvedValueOnce({ rows: [{ id: 1 }], rowCount: 1 });

    const result = await query<{ id: number }>('SELECT 1', []);

    expect(result.rows[0]?.id).toBe(1);
    expect(mockClientRelease).toHaveBeenCalled();
  });

  it('wraps successful transaction with BEGIN/COMMIT', async () => {
    mockClientQuery.mockResolvedValue({ rows: [], rowCount: 0 });

    const result = await withTransaction(async () => 'done');

    expect(result).toBe('done');
    expect(mockClientQuery).toHaveBeenCalledWith('BEGIN');
    expect(mockClientQuery).toHaveBeenCalledWith('COMMIT');
    expect(mockClientRelease).toHaveBeenCalled();
  });

  it('rolls back transaction on error', async () => {
    mockClientQuery.mockResolvedValue({ rows: [], rowCount: 0 });

    await expect(
      withTransaction(async () => {
        throw new Error('boom');
      })
    ).rejects.toThrowError('boom');

    expect(mockClientQuery).toHaveBeenCalledWith('BEGIN');
    expect(mockClientQuery).toHaveBeenCalledWith('ROLLBACK');
    expect(mockClientRelease).toHaveBeenCalled();
  });
});
