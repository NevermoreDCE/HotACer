import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery, mockCheckVersion } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
  mockCheckVersion: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
}));

vi.mock('../../db/soft-delete.ts', () => ({
  softDelete: vi.fn(),
  checkVersion: mockCheckVersion,
}));

import { addPilot, listPilots, purchaseSkill, updatePilot } from '../../services/pilot-service.ts';

describe('pilot-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('adds pilot with sequential callsign assignment', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [{ max: 3 }] })
      .mockResolvedValueOnce({ rows: [{ id: 'p1', callsign_number: 4, player_name: 'Ace' }] });

    const pilot = await addPilot('campaign-1', { player_name: 'Ace' }, 'user-1');

    expect(pilot.callsign_number).toBe(4);
    expect(mockQuery).toHaveBeenCalledTimes(2);
  });

  it('lists pilots with status filtering', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [{ id: 'p1', status: 'active' }], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ count: '1' }] });

    const result = await listPilots('campaign-1', { status: 'active' });

    expect(result.total).toBe(1);
    expect(result.items).toHaveLength(1);
  });

  it('updates pilot status with version check', async () => {
    mockCheckVersion.mockResolvedValueOnce(undefined);
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 'p1', status: 'retired', version: 2 }] });

    const result = await updatePilot('p1', 'campaign-1', { status: 'retired', version: 1 });

    expect(mockCheckVersion).toHaveBeenCalledWith('pilots', 'p1', 1);
    expect(result.status).toBe('retired');
  });

  it('purchases a gunnery skill rank using XP', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'p1',
            campaign_id: 'campaign-1',
            player_name: 'Ace',
            callsign_number: 1,
            status: 'active',
            pilot_skill: 1,
            gunnery: 0,
            tactics: 0,
            leadership: 0,
            experience_points: 2,
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'p1',
            status: 'active',
            pilot_skill: 1,
            gunnery: 1,
            tactics: 0,
            leadership: 0,
            experience_points: 1,
            version: 2,
          },
        ],
      });

    mockCheckVersion.mockResolvedValueOnce(undefined);

    const result = await purchaseSkill('p1', 'campaign-1', 'gunnery', 1);

    expect(result.gunnery).toBe(1);
    expect(result.experience_points).toBe(1);
  });
});
