import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery, mockCheckVersion, mockSoftDelete } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
  mockCheckVersion: vi.fn(),
  mockSoftDelete: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
}));

vi.mock('../../db/soft-delete.ts', () => ({
  checkVersion: mockCheckVersion,
  softDelete: mockSoftDelete,
}));

import { createShip, listShips, updateShip } from '../../services/ship-service.ts';

describe('ship-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a ship with mirrored current/max values', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 's1', pilot_id: 'p1', shields_current: 4, hull_points_current: 3 }] });

    const result = await createShip('p1', {
      chassis: 'X-wing',
      shields_max: 4,
      hull_points_max: 3,
      agility: 3,
    });

    expect(result.id).toBe('s1');
    expect(mockQuery).toHaveBeenCalledTimes(1);
  });

  it('lists ships with status filter', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 's1', status: 'active' }], rowCount: 1 });

    const result = await listShips('p1', { status: 'active' });

    expect(result.total).toBe(1);
    expect(result.items).toHaveLength(1);
  });

  it('updates ship damage with optimistic lock', async () => {
    mockCheckVersion.mockResolvedValueOnce(undefined);
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 's1', shields_current: 2, version: 2 }] });

    const result = await updateShip('s1', 'p1', {
      shields_current: 2,
      version: 1,
    });

    expect(mockCheckVersion).toHaveBeenCalledWith('ships', 's1', 1);
    expect(result.shields_current).toBe(2);
  });
});
