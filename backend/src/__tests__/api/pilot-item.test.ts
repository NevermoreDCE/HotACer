import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockGetCampaign, mockUpdatePilot, mockDeletePilot } = vi.hoisted(() => ({
  mockGetCampaign: vi.fn(),
  mockUpdatePilot: vi.fn(),
  mockDeletePilot: vi.fn(),
}));

vi.mock('../../services/campaign-service.ts', () => ({
  getCampaign: mockGetCampaign,
}));

vi.mock('../../services/pilot-service.ts', () => ({
  updatePilot: mockUpdatePilot,
  deletePilot: mockDeletePilot,
}));

import pilotItemHandler from '../../api/campaigns/[id]/pilots/[pilotId].ts';

function makeRequest(options: {
  method: string;
  token: string;
  body?: unknown;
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
    json: async () => options.body,
  } as unknown as HttpRequest;
}

describe('pilot item API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
  });

  it('PUT updates pilot', async () => {
    mockGetCampaign.mockResolvedValueOnce({ id: 'campaign-1' });
    mockUpdatePilot.mockResolvedValueOnce({ id: 'pilot-1', status: 'active', version: 2 });

    const response = await pilotItemHandler(
      makeRequest({
        method: 'PUT',
        token: createTestToken(),
        params: { id: 'campaign-1', pilotId: 'pilot-1' },
        body: { version: 1, status: 'active' },
      }),
      createInvocationContext()
    );

    expect(response.status).toBe(200);
    expect(mockUpdatePilot).toHaveBeenCalledWith('pilot-1', 'campaign-1', { version: 1, status: 'active' });
  });

  it('DELETE removes pilot', async () => {
    mockGetCampaign.mockResolvedValueOnce({ id: 'campaign-1' });
    mockDeletePilot.mockResolvedValueOnce(undefined);

    const response = await pilotItemHandler(
      makeRequest({
        method: 'DELETE',
        token: createTestToken(),
        params: { id: 'campaign-1', pilotId: 'pilot-1' },
      }),
      createInvocationContext()
    );

    expect(response.status).toBe(204);
    expect(mockDeletePilot).toHaveBeenCalledWith('pilot-1', 'campaign-1');
  });
});
