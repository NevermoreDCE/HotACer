import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockPost, mockPut, mockDelete, mutationConfigs, invalidateQueriesMock } = vi.hoisted(() => ({
  mockPost: vi.fn(),
  mockPut: vi.fn(),
  mockDelete: vi.fn(),
  mutationConfigs: [] as Array<Record<string, unknown>>,
  invalidateQueriesMock: vi.fn(),
}));

vi.mock('../../services/api', () => ({
  apiClient: {
    post: mockPost,
    put: mockPut,
    delete: mockDelete,
  },
}));

vi.mock('../../hooks/useQuery', () => ({
  queryClient: {
    invalidateQueries: invalidateQueriesMock,
  },
  useAppMutation: (config: Record<string, unknown>) => {
    mutationConfigs.push(config);
    return config;
  },
}));

import { useMutateCampaign } from '../../hooks/useMutateCampaign';

describe('useMutateCampaign', () => {
  beforeEach(() => {
    mutationConfigs.length = 0;
    mockPost.mockReset();
    mockPut.mockReset();
    mockDelete.mockReset();
    invalidateQueriesMock.mockReset();
  });

  it('wires create/update/delete mutations to api paths', async () => {
    mockPost.mockResolvedValueOnce({ data: { id: 'c1', name: 'Echo', status: 'active', version: 1 } });
    mockPut.mockResolvedValueOnce({ data: { id: 'c1', name: 'Echo', status: 'paused', version: 2 } });
    mockDelete.mockResolvedValueOnce({});

    const result = useMutateCampaign();

    const create = result.createCampaign as { mutationFn: (payload: unknown) => Promise<unknown> };
    const update = result.updateCampaign as { mutationFn: (payload: unknown) => Promise<unknown> };
    const remove = result.deleteCampaign as { mutationFn: (payload: unknown) => Promise<unknown> };

    await create.mutationFn({ name: 'Echo' });
    await update.mutationFn({ id: 'c1', status: 'paused', version: 1 });
    await remove.mutationFn({ id: 'c1' });

    expect(mockPost).toHaveBeenCalledWith('/campaigns', { name: 'Echo' });
    expect(mockPut).toHaveBeenCalledWith('/campaigns/c1', { status: 'paused', version: 1 });
    expect(mockDelete).toHaveBeenCalledWith('/campaigns/c1');

    const createConfig = mutationConfigs[0] as { onSuccess?: () => Promise<void> };
    const updateConfig = mutationConfigs[1] as { onSuccess?: (campaign: { id: string }) => Promise<void> };
    const deleteConfig = mutationConfigs[2] as { onSuccess?: () => Promise<void> };

    await createConfig.onSuccess?.();
    await updateConfig.onSuccess?.({ id: 'c1' });
    await deleteConfig.onSuccess?.();

    expect(invalidateQueriesMock).toHaveBeenCalled();
  });
});
