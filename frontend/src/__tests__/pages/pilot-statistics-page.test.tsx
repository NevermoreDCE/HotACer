import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockUseAppQuery } = vi.hoisted(() => ({
  mockUseAppQuery: vi.fn(),
}));

vi.mock('next/router', () => ({
  useRouter: () => ({ query: { pilotId: 'pilot-1' } }),
}));

vi.mock('../../hooks/useQuery', () => ({
  AppQueryProvider: ({ children }: { children: React.ReactNode }) => children,
  useAppQuery: mockUseAppQuery,
}));

vi.mock('../../components/PilotStatistics', () => ({
  PilotStatistics: ({ data }: { data: unknown }) => <div>{data ? 'Stats Loaded' : 'No Stats'}</div>,
}));

import PilotStatisticsPage from '../../pages/pilots/[pilotId]/statistics';

describe('PilotStatisticsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders stats block when query has data', () => {
    mockUseAppQuery.mockReturnValue({
      data: {
        total_encounters: 3,
        wins: 2,
        losses: 1,
        draws: 0,
        total_kills: 4,
        total_damage: 12,
        survival_rate: 67,
      },
      isLoading: false,
      error: null,
    });

    render(<PilotStatisticsPage />);

    expect(screen.getByText('Pilot Performance')).toBeInTheDocument();
    expect(screen.getByText('Stats Loaded')).toBeInTheDocument();
  });

  it('shows loading and error copy', () => {
    mockUseAppQuery.mockReturnValueOnce({ data: undefined, isLoading: true, error: null });
    render(<PilotStatisticsPage />);
    expect(screen.getByText('Loading statistics...')).toBeInTheDocument();

    mockUseAppQuery.mockReturnValueOnce({ data: undefined, isLoading: false, error: new Error('fail') });
    render(<PilotStatisticsPage />);
    expect(screen.getByText('Failed to load statistics.')).toBeInTheDocument();
  });
});
