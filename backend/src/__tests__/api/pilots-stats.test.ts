import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockGetPilotStatistics, mockQuery } = vi.hoisted(() => ({
  mockGetPilotStatistics: vi.fn(),
  mockQuery: vi.fn(),
}));

vi.mock('../../services/encounter-service.ts', () => ({
  getPilotStatistics: mockGetPilotStatistics,
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
}));

import pilotStatsHandler from '../../api/pilots/[id]/statistics.ts';

function makeRequest(options: {
  method: string;
  token: string;
  params?: Record<string, string>;
}): HttpRequest {
  const headers = {
    get: (name: string) => (name.toLowerCase() === 'authorization' ? `Bearer ${options.token}` : null),
  };

  return {
    method: options.method,
    url: 'http://localhost:7071/api/test',
    headers,
    query: { get: () => null },
    params: options.params ?? {},
    json: async () => ({}),
  } as unknown as HttpRequest;
}

describe('pilot statistics API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
  });

  it('GET /pilots/{id}/statistics returns summary and history', async () => {
    mockGetPilotStatistics.mockResolvedValueOnce({
      total_encounters: 4,
      wins: 3,
      losses: 1,
      draws: 0,
      total_kills: 5,
      total_damage: 21,
      survival_rate: 75,
    });

    mockQuery.mockResolvedValueOnce({
      rows: [{ id: 'enc-1', campaign_id: 'campaign-1', encounter_date: '2026-06-28', enemy_type: 'TIE Patrol', outcome: 'win' }],
    });

    const response = await pilotStatsHandler(
      makeRequest({ method: 'GET', token: createTestToken(), params: { id: 'pilot-1' } }),
      createInvocationContext()
    );

    expect(response.status).toBe(200);
    expect(mockGetPilotStatistics).toHaveBeenCalledWith('pilot-1');
  });
});
