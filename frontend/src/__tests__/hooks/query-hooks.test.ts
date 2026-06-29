import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';

const { mockGet, capturedOptions } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  capturedOptions: [] as Array<{ queryFn?: () => Promise<unknown>; queryKey?: unknown }>,
}));

vi.mock('../../services/api', () => ({
  apiClient: {
    get: mockGet,
  },
}));

vi.mock('../../hooks/useQuery', () => ({
  useAppQuery: (options: { queryFn?: () => Promise<unknown>; queryKey?: unknown }) => {
    capturedOptions.push(options);
    return { data: undefined, isLoading: false };
  },
}));

import { useQueryCampaigns } from '../../hooks/useQueryCampaigns';
import { useQueryEncounters } from '../../hooks/useQueryEncounters';
import { useQueryShips } from '../../hooks/useQueryShips';

describe('query hooks path building', () => {
  beforeEach(() => {
    mockGet.mockReset();
    capturedOptions.length = 0;
  });

  it('builds campaigns query string from filters', async () => {
    mockGet.mockResolvedValueOnce({ data: { campaigns: [], total: 0, limit: 10, offset: 0 } });

    renderHook(() => useQueryCampaigns({ status: 'active', limit: 10, offset: 0 }));

    const options = capturedOptions[0];
    await options?.queryFn?.();

    expect(mockGet).toHaveBeenCalledWith('/campaigns?status=active&limit=10&offset=0');
  });

  it('builds campaigns path without filters', async () => {
    mockGet.mockResolvedValueOnce({ data: { campaigns: [], total: 0, limit: 20, offset: 0 } });

    renderHook(() => useQueryCampaigns());

    const options = capturedOptions[0];
    await options?.queryFn?.();

    expect(mockGet).toHaveBeenCalledWith('/campaigns');
  });

  it('builds ships path with status query', async () => {
    mockGet.mockResolvedValueOnce({ data: { ships: [], total: 0, limit: 20, offset: 0 } });

    renderHook(() => useQueryShips('pilot-1', { status: 'active' }));

    const options = capturedOptions[0];
    await options?.queryFn?.();

    expect(mockGet).toHaveBeenCalledWith('/pilots/pilot-1/ships?status=active');
  });

  it('builds ships path without status query', async () => {
    mockGet.mockResolvedValueOnce({ data: { ships: [], total: 0, limit: 20, offset: 0 } });

    renderHook(() => useQueryShips('pilot-1'));

    const options = capturedOptions[0];
    await options?.queryFn?.();

    expect(mockGet).toHaveBeenCalledWith('/pilots/pilot-1/ships');
  });

  it('builds encounters path with filter set', async () => {
    mockGet.mockResolvedValueOnce({ data: { encounters: [], total: 0, limit: 20, offset: 0 } });

    renderHook(() =>
      useQueryEncounters('campaign-1', {
        start_date: '2026-01-01',
        end_date: '2026-12-31',
        enemy_type: 'TIE',
        outcome: 'win',
      })
    );

    const options = capturedOptions[0];
    await options?.queryFn?.();

    expect(mockGet).toHaveBeenCalledWith(
      '/campaigns/campaign-1/encounters?start_date=2026-01-01&end_date=2026-12-31&enemy_type=TIE&outcome=win'
    );
  });

  it('builds encounters path without filters', async () => {
    mockGet.mockResolvedValueOnce({ data: { encounters: [], total: 0, limit: 20, offset: 0 } });

    renderHook(() => useQueryEncounters('campaign-1'));

    const options = capturedOptions[0];
    await options?.queryFn?.();

    expect(mockGet).toHaveBeenCalledWith('/campaigns/campaign-1/encounters');
  });
});
