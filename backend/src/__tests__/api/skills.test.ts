import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockPurchaseSkill } = vi.hoisted(() => ({
  mockPurchaseSkill: vi.fn(),
}));

vi.mock('../../services/pilot-service.ts', () => ({
  purchaseSkill: mockPurchaseSkill,
}));

import skillsHandler from '../../api/pilots/[id]/skills.ts';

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

describe('pilot skills API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
  });

  it('PUT purchases pilot skill', async () => {
    mockPurchaseSkill.mockResolvedValueOnce({ id: 'pilot-1', gunnery: 2, version: 2 });

    const response = await skillsHandler(
      makeRequest({
        method: 'PUT',
        token: createTestToken(),
        params: { id: 'pilot-1' },
        query: { campaignId: 'campaign-1' },
        body: { skill: 'gunnery', version: 1 },
      }),
      createInvocationContext()
    );

    expect(response.status).toBe(200);
    expect(mockPurchaseSkill).toHaveBeenCalledWith('pilot-1', 'campaign-1', 'gunnery', 1);
  });

  it('rejects unsupported method', async () => {
    const response = await skillsHandler(
      makeRequest({ method: 'POST', token: createTestToken(), params: { id: 'pilot-1' } }),
      createInvocationContext()
    );

    expect(response.status).toBe(405);
  });
});
