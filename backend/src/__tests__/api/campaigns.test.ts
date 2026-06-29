import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const {
  mockCreateCampaign,
  mockListCampaigns,
  mockGetCampaign,
  mockUpdateCampaign,
  mockDeleteCampaign,
} = vi.hoisted(() => ({
  mockCreateCampaign: vi.fn(),
  mockListCampaigns: vi.fn(),
  mockGetCampaign: vi.fn(),
  mockUpdateCampaign: vi.fn(),
  mockDeleteCampaign: vi.fn(),
}));

vi.mock('../../services/campaign-service.ts', () => ({
  createCampaign: mockCreateCampaign,
  listCampaigns: mockListCampaigns,
  getCampaign: mockGetCampaign,
  updateCampaign: mockUpdateCampaign,
  deleteCampaign: mockDeleteCampaign,
}));

import campaignsHandler from '../../api/campaigns/index.ts';
import campaignByIdHandler from '../../api/campaigns/[id].ts';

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

describe('campaigns API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
  });

  it('POST /campaigns creates campaign', async () => {
    const token = createTestToken();
    const request = makeRequest({ method: 'POST', token, body: { name: 'Echo Base' } });
    const context = createInvocationContext();

    mockCreateCampaign.mockResolvedValueOnce({ id: 'c1', name: 'Echo Base', status: 'active', version: 1 });

    const response = await campaignsHandler(request, context);

    expect(response.status).toBe(201);
    expect(mockCreateCampaign).toHaveBeenCalledTimes(1);
  });

  it('GET /campaigns applies status/limit/offset filters', async () => {
    const token = createTestToken();
    const request = makeRequest({
      method: 'GET',
      token,
      query: { status: 'active', limit: '10', offset: '5' },
    });
    const context = createInvocationContext();

    mockListCampaigns.mockResolvedValueOnce({ items: [{ id: 'c1' }], total: 1, limit: 10, offset: 5 });

    const response = await campaignsHandler(request, context);

    expect(response.status).toBe(200);
    expect(mockListCampaigns).toHaveBeenCalledWith('test-user-1', {
      status: 'active',
      limit: 10,
      offset: 5,
    });
  });

  it('PUT /campaigns/{id} returns 409 on optimistic conflict', async () => {
    const token = createTestToken();
    const request = makeRequest({
      method: 'PUT',
      token,
      params: { id: 'c1' },
      body: { name: 'Rename', version: 1 },
    });
    const context = createInvocationContext();

    mockUpdateCampaign.mockRejectedValueOnce(
      Object.assign(new Error('Version mismatch'), { code: 'VERSION_CONFLICT', currentVersion: 3 })
    );

    const response = await campaignByIdHandler(request, context);

    expect(response.status).toBe(409);
  });
});
