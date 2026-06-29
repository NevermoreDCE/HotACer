import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery, mockCheckVersion } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
  mockCheckVersion: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
}));

vi.mock('../../db/soft-delete.ts', () => ({
  checkVersion: mockCheckVersion,
}));

import { createLoadout, updateLoadout } from '../../services/loadout-service.ts';

describe('loadout-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates loadout and links it to ship', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [{ id: 's1' }] })
      .mockResolvedValueOnce({ rows: [{ id: 'l1', ship_id: 's1', cost_points: 4 }] })
      .mockResolvedValueOnce({ rows: [] });

    const result = await createLoadout('s1', {
      weapons: [{ type: 'Cannon', quantity: 2, modifications: [], fired_this_round: 0 }],
      upgrades: [],
      cost_points: 2,
    });

    expect(result.id).toBe('l1');
    expect(mockQuery).toHaveBeenCalledTimes(3);
  });

  it('updates loadout with version lock', async () => {
    mockCheckVersion.mockResolvedValueOnce(undefined);
    mockQuery
      .mockResolvedValueOnce({ rows: [{ id: 's1' }] })
      .mockResolvedValueOnce({ rows: [{ id: 'l1', version: 2, cost_points: 5 }] });

    const result = await updateLoadout('l1', 's1', {
      weapons: [{ type: 'Cannon', quantity: 3, modifications: [], fired_this_round: 0 }],
      upgrades: [{ slot: 1, type: 'Missile Launcher', modifications: [] }],
      cost_points: 5,
      version: 1,
    });

    expect(mockCheckVersion).toHaveBeenCalledWith('loadouts', 'l1', 1);
    expect(result.cost_points).toBe(5);
  });
});
