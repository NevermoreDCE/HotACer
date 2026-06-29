import type { HttpRequest } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInvocationContext, createTestToken } from '../setup.ts';

const { mockCreateShip, mockListShips, mockGetShip, mockUpdateShip, mockDeleteShip } = vi.hoisted(() => ({
  mockCreateShip: vi.fn(),
  mockListShips: vi.fn(),
  mockGetShip: vi.fn(),
  mockUpdateShip: vi.fn(),
  mockDeleteShip: vi.fn(),
}));

vi.mock('../../services/ship-service.ts', () => ({
  createShip: mockCreateShip,
  listShips: mockListShips,
  getShip: mockGetShip,
  updateShip: mockUpdateShip,
  deleteShip: mockDeleteShip,
}));

import shipCollectionHandler from '../../api/pilots/[id]/ships/index.ts';
import shipItemHandler from '../../api/pilots/[id]/ships/[shipId].ts';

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

describe('ships API', () => {
  beforeEach(() => {
    process.env['JWT_SECRET'] = 'hotac-test-secret';
    vi.clearAllMocks();
  });

  it('POST /pilots/{id}/ships creates ship', async () => {
    const request = makeRequest({
      method: 'POST',
      token: createTestToken(),
      params: { id: 'pilot-1' },
      body: { chassis: 'X-wing', shields_max: 4, hull_points_max: 3, agility: 3 },
    });

    mockCreateShip.mockResolvedValueOnce({ id: 'ship-1', pilot_id: 'pilot-1' });

    const response = await shipCollectionHandler(request, createInvocationContext());

    expect(response.status).toBe(201);
    expect(mockCreateShip).toHaveBeenCalledTimes(1);
  });

  it('PUT /pilots/{id}/ships/{shipId} updates damage with version lock', async () => {
    const request = makeRequest({
      method: 'PUT',
      token: createTestToken(),
      params: { id: 'pilot-1', shipId: 'ship-1' },
      body: { shields_current: 2, hull_points_current: 1, system_damage: ['engines'], version: 1 },
    });

    mockUpdateShip.mockResolvedValueOnce({ id: 'ship-1', shields_current: 2, hull_points_current: 1, version: 2 });

    const response = await shipItemHandler(request, createInvocationContext());

    expect(response.status).toBe(200);
    expect(mockUpdateShip).toHaveBeenCalledWith('ship-1', 'pilot-1', {
      shields_current: 2,
      hull_points_current: 1,
      system_damage: ['engines'],
      version: 1,
    });
  });
});
