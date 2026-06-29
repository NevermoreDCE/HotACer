import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockPost, invalidateQueriesMock } = vi.hoisted(() => ({
  mockPost: vi.fn(),
  invalidateQueriesMock: vi.fn(),
}));

vi.mock('../../services/api', () => ({
  apiClient: {
    post: mockPost,
  },
}));

vi.mock('../../hooks/useQuery', () => ({
  queryClient: {
    invalidateQueries: invalidateQueriesMock,
  },
  useAppMutation: (config: Record<string, unknown>) => config,
}));

import { useMutateEncounter } from '../../hooks/useMutateEncounter';

describe('useMutateEncounter', () => {
  beforeEach(() => {
    mockPost.mockReset();
    invalidateQueriesMock.mockReset();
  });

  it('posts encounter payload to campaign endpoint', async () => {
    mockPost.mockResolvedValueOnce({ data: { id: 'enc-1', campaign_id: 'campaign-1' } });

    const result = useMutateEncounter();
    const mutation = result.recordEncounter as { mutationFn: (payload: unknown) => Promise<unknown> };

    await mutation.mutationFn({
      campaignId: 'campaign-1',
      encounter_date: '2026-06-28',
      outcome: 'win',
      pilot_performance: [
        {
          pilot_id: 'pilot-1',
          shots_fired: 1,
          hits: 1,
          damage_dealt: 1,
          kill_credit: 1,
        },
      ],
    });

    expect(mockPost).toHaveBeenCalledWith('/campaigns/campaign-1/encounters', {
      encounter_date: '2026-06-28',
      outcome: 'win',
      pilot_performance: [
        {
          pilot_id: 'pilot-1',
          shots_fired: 1,
          hits: 1,
          damage_dealt: 1,
          kill_credit: 1,
        },
      ],
    });

    await (result.recordEncounter as { onSuccess?: (encounter: { campaign_id: string }) => Promise<void> }).onSuccess?.({
      campaign_id: 'campaign-1',
    });
    expect(invalidateQueriesMock).toHaveBeenCalledWith({ queryKey: ['encounters', 'campaign-1'] });
  });
});
