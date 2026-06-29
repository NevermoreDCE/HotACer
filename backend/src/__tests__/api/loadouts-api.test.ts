import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockCreateLoadout, mockUpdateLoadout } = vi.hoisted(() => ({
  mockCreateLoadout: vi.fn(),
  mockUpdateLoadout: vi.fn(),
}));

vi.mock('../../services/loadout-service.ts', () => ({
  createLoadout: mockCreateLoadout,
  updateLoadout: mockUpdateLoadout,
}));

import createLoadoutHandler from '../../api/ships/[id]/loadouts/index.ts';
import updateLoadoutHandler from '../../api/ships/[id]/loadouts/[loadoutId].ts';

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

describe('loadouts API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
  });

  it('POST creates loadout for ship', async () => {
    mockCreateLoadout.mockResolvedValueOnce({ id: 'loadout-1', ship_id: 'ship-1' });

    const response = await createLoadoutHandler(
      makeRequest({
        method: 'POST',
        token: createTestToken(),
        params: { id: 'ship-1' },
        body: { weapons: [], upgrades: [], cost_points: 0 },
      }),
      createInvocationContext()
    );

    expect(response.status).toBe(201);
    expect(mockCreateLoadout).toHaveBeenCalledWith('ship-1', { weapons: [], upgrades: [], cost_points: 0 });
  });

  it('PUT updates loadout for ship', async () => {
    mockUpdateLoadout.mockResolvedValueOnce({ id: 'loadout-1', ship_id: 'ship-1', version: 2 });

    const response = await updateLoadoutHandler(
      makeRequest({
        method: 'PUT',
        token: createTestToken(),
        params: { id: 'ship-1', loadoutId: 'loadout-1' },
        body: { weapons: [], upgrades: [], cost_points: 1, version: 1 },
      }),
      createInvocationContext()
    );

    expect(response.status).toBe(200);
    expect(mockUpdateLoadout).toHaveBeenCalledWith('loadout-1', 'ship-1', {
      weapons: [],
      upgrades: [],
      cost_points: 1,
      version: 1,
    });
  });
});
