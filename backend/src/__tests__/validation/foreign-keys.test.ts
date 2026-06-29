import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
}));

vi.mock('../../db/soft-delete.ts', () => ({
  checkVersion: vi.fn(),
}));

import { createLoadout } from '../../services/loadout-service.ts';
import { recordEncounter } from '../../services/encounter-service.ts';

describe('foreign key validations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects loadout creation for missing ship reference', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    await expect(
      createLoadout('missing-ship', {
        weapons: [{ type: 'Cannon', quantity: 1, modifications: [], fired_this_round: 0 }],
        upgrades: [],
        cost_points: 1,
      })
    ).rejects.toMatchObject({ code: 'FK_REFERENCE_MISSING' });
  });

  it('rejects encounter creation for invalid campaign/pilot refs', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    await expect(
      recordEncounter('missing-campaign', {
        encounter_date: '2026-06-28',
        outcome: 'win',
        pilot_performance: [
          { pilot_id: '550e8400-e29b-41d4-a716-446655440000', shots_fired: 1, hits: 1, damage_dealt: 1, kill_credit: 1 },
        ],
      })
    ).rejects.toMatchObject({ code: 'FK_REFERENCE_MISSING' });
  });
});
