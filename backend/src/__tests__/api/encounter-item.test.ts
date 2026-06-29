import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockGetCampaign, mockGetEncounter } = vi.hoisted(() => ({
  mockGetCampaign: vi.fn(),
  mockGetEncounter: vi.fn(),
}));

vi.mock('../../services/campaign-service.ts', () => ({
  getCampaign: mockGetCampaign,
}));

vi.mock('../../services/encounter-service.ts', () => ({
  getEncounter: mockGetEncounter,
}));

import encounterByIdHandler from '../../api/campaigns/[id]/encounters/[encounterId].ts';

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

describe('encounter item API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
  });

  it('GET returns encounter details', async () => {
    mockGetCampaign.mockResolvedValueOnce({ id: 'campaign-1' });
    mockGetEncounter.mockResolvedValueOnce({ id: 'enc-1', campaign_id: 'campaign-1' });

    const response = await encounterByIdHandler(
      makeRequest({
        method: 'GET',
        token: createTestToken(),
        params: { id: 'campaign-1', encounterId: 'enc-1' },
      }),
      createInvocationContext()
    );

    expect(response.status).toBe(200);
    expect(mockGetCampaign).toHaveBeenCalledWith('campaign-1', 'test-user-1');
    expect(mockGetEncounter).toHaveBeenCalledWith('enc-1', 'campaign-1');
  });

  it('rejects unsupported method', async () => {
    const response = await encounterByIdHandler(
      makeRequest({
        method: 'POST',
        token: createTestToken(),
        params: { id: 'campaign-1', encounterId: 'enc-1' },
      }),
      createInvocationContext()
    );

    expect(response.status).toBe(405);
  });
});
