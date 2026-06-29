import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockGetCampaignById, mockUpdateCampaign, mockDeleteCampaign } = vi.hoisted(() => ({
  mockGetCampaignById: vi.fn(),
  mockUpdateCampaign: vi.fn(),
  mockDeleteCampaign: vi.fn(),
}));

vi.mock('../../services/campaign-service.ts', () => ({
  getCampaignById: mockGetCampaignById,
  updateCampaign: mockUpdateCampaign,
  deleteCampaign: mockDeleteCampaign,
}));

import campaignByIdHandler from '../../api/campaigns/[id].ts';

function makeRequest(options: {
  token: string;
  query?: Record<string, string>;
}): HttpRequest {
  const headers = {
    get: (name: string) => (name.toLowerCase() === 'authorization' ? `Bearer ${options.token}` : null),
  };
  const query = {
    get: (name: string) => options.query?.[name] ?? null,
  };

  return {
    method: 'GET',
    url: 'http://localhost:7071/api/test',
    headers,
    query,
    params: { id: 'campaign-1' },
    json: async () => ({}),
  } as unknown as HttpRequest;
}

describe('campaign recovery endpoint', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
  });

  it('supports include_deleted=true recovery query', async () => {
    mockGetCampaignById.mockResolvedValueOnce({ id: 'campaign-1', deleted_at: '2026-06-01T00:00:00Z' });

    const response = await campaignByIdHandler(
      makeRequest({ token: createTestToken(), query: { include_deleted: 'true' } }),
      createInvocationContext()
    );

    expect(response.status).toBe(200);
    expect(mockGetCampaignById).toHaveBeenCalledWith('campaign-1', 'test-user-1', { includeDeleted: true });
  });
});
