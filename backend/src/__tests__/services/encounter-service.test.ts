import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
}));

import { calculatePerformanceMetrics, recordEncounter } from '../../services/encounter-service.ts';

describe('encounter-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calculates kill and damage metrics', () => {
    const metrics = calculatePerformanceMetrics([
      { shots_fired: 10, hits: 6, damage_dealt: 9, kill_credit: 1 },
      { shots_fired: 5, hits: 2, damage_dealt: 3, kill_credit: 0 },
    ]);

    expect(metrics.totalKills).toBe(1);
    expect(metrics.totalDamage).toBe(12);
    expect(metrics.averageAccuracy).toBe(53);
  });

  it('records encounter and persists snapshot data', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [{ id: 'campaign-1' }] })
      .mockResolvedValueOnce({ rows: [{ count: '1' }] })
      .mockResolvedValueOnce({
        rows: [
          {
            pilot_id: 'pilot-1',
            ship_id: 'ship-1',
            chassis: 'X-wing',
            shields_current: 4,
            shields_max: 4,
            hull_points_current: 3,
            hull_points_max: 3,
            system_damage: [],
            weapons: [],
            upgrades: [],
            pilot_skill: 2,
            experience_points: 5,
          },
        ],
      })
      .mockResolvedValueOnce({ rows: [{ id: 'enc-1', campaign_id: 'campaign-1' }] });

    await recordEncounter('campaign-1', {
      encounter_date: '2026-06-28',
      enemy_type: 'TIE Patrol',
      enemy_count: 3,
      outcome: 'win',
      pilot_performance: [
        {
          pilot_id: 'pilot-1',
          shots_fired: 10,
          hits: 6,
          damage_dealt: 8,
          kill_credit: 1,
        },
      ],
      encounter_notes: 'Quick strike',
    });

    expect(mockQuery).toHaveBeenCalledTimes(4);
    const insertCall = mockQuery.mock.calls[3];
    const params = insertCall?.[1] as unknown[];
    expect(typeof params[7]).toBe('string');
    expect(String(params[7])).toContain('ship-1');
  });
});
