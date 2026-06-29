import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGet, mockPost, mockMutateAsync, mockUseAppQuery } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockMutateAsync: vi.fn(),
  mockUseAppQuery: vi.fn(),
}));

vi.mock('next/router', () => ({
  useRouter: () => ({ query: { id: 'campaign-1' } }),
}));

vi.mock('../../hooks/useQuery', () => ({
  AppQueryProvider: ({ children }: { children: React.ReactNode }) => children,
  queryClient: {
    invalidateQueries: vi.fn(),
  },
  useAppQuery: mockUseAppQuery,
  useAppMutation: () => ({ isPending: false, mutateAsync: mockMutateAsync }),
}));

vi.mock('../../services/api', () => ({
  apiClient: {
    get: mockGet,
    post: mockPost,
  },
}));

vi.mock('../../components/PilotForm', () => ({
  PilotForm: ({ onSubmit }: { onSubmit: (payload: { player_name: string }) => Promise<void> }) => (
    <button onClick={() => onSubmit({ player_name: 'Ace' })}>Add Pilot</button>
  ),
}));

vi.mock('../../components/PilotList', () => ({
  PilotList: () => <div>Pilot List</div>,
}));

import CampaignDetailPage from '../../pages/campaigns/[id]';

describe('CampaignDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAppQuery.mockReturnValue({
      data: { pilots: [], total: 0, limit: 20, offset: 0 },
      isLoading: false,
      error: null,
    });
  });

  it('renders and submits pilot creation flow', () => {
    render(<CampaignDetailPage />);

    expect(screen.getByText('Campaign Pilots')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add Pilot' }));
    expect(mockMutateAsync).toHaveBeenCalledWith({ player_name: 'Ace' });
  });

  it('shows loading and error states', () => {
    mockUseAppQuery.mockReturnValueOnce({ data: undefined, isLoading: true, error: null });
    render(<CampaignDetailPage />);
    expect(screen.getByText('Loading pilots...')).toBeInTheDocument();

    mockUseAppQuery.mockReturnValueOnce({ data: undefined, isLoading: false, error: new Error('fail') });
    render(<CampaignDetailPage />);
    expect(screen.getByText('Failed to load pilots.')).toBeInTheDocument();
  });
});
