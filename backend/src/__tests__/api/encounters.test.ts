import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockGetCampaign, mockRecordEncounter, mockListEncounters } = vi.hoisted(() => ({
  mockGetCampaign: vi.fn(),
  mockRecordEncounter: vi.fn(),
  mockListEncounters: vi.fn(),
}));

vi.mock('../../services/campaign-service.ts', () => ({
  getCampaign: mockGetCampaign,
}));

vi.mock('../../services/encounter-service.ts', () => ({
  recordEncounter: mockRecordEncounter,
  listEncounters: mockListEncounters,
}));

import encountersHandler from '../../api/campaigns/[id]/encounters/index.ts';

function makeRequest(options: {
  method: string;
  token: string;
  body?: unknown;
  params?: Record<string, string>;
  query?: Record<string, string>;
}): HttpRequest {
  const headers = {
    get: (name: string) => (name.toLowerCase() === 'authorization' ? `Bearer ${options.token}` : null),
  };
  const query = {
    get: (name: string) => options.query?.[name] ?? null,
  };

  return {
    method: options.method,
    url: 'http://localhost:7071/api/test',
    headers,
    query,
    params: options.params ?? {},
    json: async () => options.body,
  } as unknown as HttpRequest;
}

describe('encounters API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
    mockGetCampaign.mockResolvedValue({ id: 'campaign-1', created_by: 'test-user-1' });
  });

  it('POST /campaigns/{id}/encounters records encounter', async () => {
    const request = makeRequest({
      method: 'POST',
      token: createTestToken(),
      params: { id: 'campaign-1' },
      body: {
        encounter_date: '2026-06-28',
        enemy_type: 'TIE Patrol',
        enemy_count: 3,
        outcome: 'win',
        pilot_performance: [{ pilot_id: '550e8400-e29b-41d4-a716-446655440000', shots_fired: 5, hits: 3, damage_dealt: 4, kill_credit: 1 }],
      },
    });

    mockRecordEncounter.mockResolvedValueOnce({ id: 'enc-1', campaign_id: 'campaign-1' });

    const response = await encountersHandler(request, createInvocationContext());

    expect(response.status).toBe(201);
    expect(mockRecordEncounter).toHaveBeenCalledTimes(1);
  });

  it('GET /campaigns/{id}/encounters supports filtering', async () => {
    const request = makeRequest({
      method: 'GET',
      token: createTestToken(),
      params: { id: 'campaign-1' },
      query: { outcome: 'win', enemy_type: 'TIE Patrol', start_date: '2026-06-01', end_date: '2026-06-30' },
    });

    mockListEncounters.mockResolvedValueOnce({ items: [{ id: 'enc-1' }], total: 1, limit: 50, offset: 0 });

    const response = await encountersHandler(request, createInvocationContext());

    expect(response.status).toBe(200);
    expect(mockListEncounters).toHaveBeenCalledWith('campaign-1', {
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      enemyType: 'TIE Patrol',
      outcome: 'win',
      limit: 50,
      offset: 0,
    });
  });
});
