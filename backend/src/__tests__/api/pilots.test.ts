import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockGetCampaign, mockAddPilot, mockListPilots } = vi.hoisted(() => ({
  mockGetCampaign: vi.fn(),
  mockAddPilot: vi.fn(),
  mockListPilots: vi.fn(),
}));

vi.mock('../../services/campaign-service.ts', () => ({
  getCampaign: mockGetCampaign,
}));

vi.mock('../../services/pilot-service.ts', () => ({
  addPilot: mockAddPilot,
  listPilots: mockListPilots,
  updatePilot: vi.fn(),
  deletePilot: vi.fn(),
}));

import campaignPilotsHandler from '../../api/campaigns/[id]/pilots/index.ts';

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

describe('pilots API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
    mockGetCampaign.mockResolvedValue({ id: 'campaign-1', created_by: 'test-user-1' });
  });

  it('POST /campaigns/{id}/pilots adds pilot', async () => {
    const token = createTestToken();
    const request = makeRequest({
      method: 'POST',
      token,
      params: { id: 'campaign-1' },
      body: { player_name: 'Ace Player', pilot_name: 'Red Leader', faction: 'Rebel' },
    });
    const context = createInvocationContext();

    mockAddPilot.mockResolvedValueOnce({ id: 'p1', callsign_number: 1, player_name: 'Ace Player' });

    const response = await campaignPilotsHandler(request, context);

    expect(response.status).toBe(201);
    expect(mockAddPilot).toHaveBeenCalledTimes(1);
  });

  it('GET /campaigns/{id}/pilots supports status filtering', async () => {
    const token = createTestToken();
    const request = makeRequest({
      method: 'GET',
      token,
      params: { id: 'campaign-1' },
      query: { status: 'active' },
    });
    const context = createInvocationContext();

    mockListPilots.mockResolvedValueOnce({ items: [{ id: 'p1' }], total: 1, limit: 50, offset: 0 });

    const response = await campaignPilotsHandler(request, context);

    expect(response.status).toBe(200);
    expect(mockListPilots).toHaveBeenCalledWith('campaign-1', {
      status: 'active',
      limit: 50,
      offset: 0,
    });
  });
});
