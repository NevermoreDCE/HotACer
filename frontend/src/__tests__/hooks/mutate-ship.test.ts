import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockPost, mockPut, invalidateQueriesMock } = vi.hoisted(() => ({
  mockPost: vi.fn(),
  mockPut: vi.fn(),
  invalidateQueriesMock: vi.fn(),
}));

vi.mock('../../services/api', () => ({
  apiClient: {
    post: mockPost,
    put: mockPut,
  },
}));

vi.mock('../../hooks/useQuery', () => ({
  queryClient: {
    invalidateQueries: invalidateQueriesMock,
  },
  useAppMutation: (config: Record<string, unknown>) => config,
}));

import { useMutateShip } from '../../hooks/useMutateShip';

describe('useMutateShip', () => {
  beforeEach(() => {
    mockPost.mockReset();
    mockPut.mockReset();
    invalidateQueriesMock.mockReset();
  });

  it('uses correct API paths for ship create and update', async () => {
    mockPost.mockResolvedValueOnce({ data: { id: 'ship-1', pilot_id: 'pilot-1' } });
    mockPut.mockResolvedValueOnce({ data: { id: 'ship-1', pilot_id: 'pilot-1' } });

    const result = useMutateShip();

    const create = result.createShip as { mutationFn: (payload: unknown) => Promise<unknown> };
    const update = result.updateShip as { mutationFn: (payload: unknown) => Promise<unknown> };

    await create.mutationFn({
      pilotId: 'pilot-1',
      chassis: 'X-wing',
      shields_max: 4,
      hull_points_max: 3,
      agility: 3,
    });

    await update.mutationFn({
      pilotId: 'pilot-1',
      shipId: 'ship-1',
      shields_current: 3,
      hull_points_current: 2,
      version: 1,
    });

    expect(mockPost).toHaveBeenCalledWith('/pilots/pilot-1/ships', {
      chassis: 'X-wing',
      shields_max: 4,
      hull_points_max: 3,
      agility: 3,
    });
    expect(mockPut).toHaveBeenCalledWith('/pilots/pilot-1/ships/ship-1', {
      shields_current: 3,
      hull_points_current: 2,
      version: 1,
    });

    await (result.createShip as { onSuccess?: (ship: { pilot_id: string }) => Promise<void> }).onSuccess?.({
      pilot_id: 'pilot-1',
    });
    await (result.updateShip as { onSuccess?: (ship: { pilot_id: string; id: string }) => Promise<void> }).onSuccess?.({
      pilot_id: 'pilot-1',
      id: 'ship-1',
    });

    expect(invalidateQueriesMock).toHaveBeenCalled();
  });
});
