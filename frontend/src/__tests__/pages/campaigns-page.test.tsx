import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockCreateMutate, mockDeleteMutate, mockUseQueryCampaigns } = vi.hoisted(() => ({
  mockCreateMutate: vi.fn(),
  mockDeleteMutate: vi.fn(),
  mockUseQueryCampaigns: vi.fn(),
}));

vi.mock('../../hooks/useQuery', () => ({
  AppQueryProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../../hooks/useQueryCampaigns', () => ({
  useQueryCampaigns: mockUseQueryCampaigns,
}));

vi.mock('../../hooks/useMutateCampaign', () => ({
  useMutateCampaign: () => ({
    createCampaign: { isPending: false, mutateAsync: mockCreateMutate },
    deleteCampaign: { isPending: false, mutateAsync: mockDeleteMutate },
  }),
}));

vi.mock('../../components/CampaignForm', () => ({
  CampaignForm: ({ onSubmit }: { onSubmit: (payload: { name: string }) => Promise<void> }) => (
    <button onClick={() => onSubmit({ name: 'Echo Base' })}>Create Campaign</button>
  ),
}));

vi.mock('../../components/CampaignList', () => ({
  CampaignList: ({ onDeleteCampaign }: { onDeleteCampaign: (id: string) => Promise<void> }) => (
    <button onClick={() => onDeleteCampaign('campaign-1')}>Delete Campaign</button>
  ),
}));

import CampaignsPage from '../../pages/campaigns';

describe('CampaignsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQueryCampaigns.mockReturnValue({
      data: { campaigns: [], total: 0, limit: 20, offset: 0 },
      isLoading: false,
      error: null,
    });
  });

  it('renders and wires create/delete callbacks', async () => {
    render(<CampaignsPage />);

    expect(screen.getByText('Campaigns')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Create Campaign' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete Campaign' }));

    expect(mockCreateMutate).toHaveBeenCalledWith({ name: 'Echo Base' });
    expect(mockDeleteMutate).toHaveBeenCalledWith({ id: 'campaign-1' });
  });
});
