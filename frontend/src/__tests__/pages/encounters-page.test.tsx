import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockRecordEncounter, mockUseQueryEncounters, mockSubmitPilotPerformance } = vi.hoisted(() => ({
  mockRecordEncounter: vi.fn(),
  mockUseQueryEncounters: vi.fn(),
  mockSubmitPilotPerformance: vi.fn(),
}));

vi.mock('next/router', () => ({
  useRouter: () => ({ query: { id: 'campaign-1' } }),
}));

vi.mock('../../hooks/useQuery', () => ({
  AppQueryProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../../hooks/useQueryEncounters', () => ({
  useQueryEncounters: mockUseQueryEncounters,
}));

vi.mock('../../hooks/useMutateEncounter', () => ({
  useMutateEncounter: () => ({
    recordEncounter: {
      isPending: false,
      mutateAsync: mockRecordEncounter,
    },
  }),
}));

vi.mock('../../components/PilotPerformanceForm', () => ({
  PilotPerformanceForm: ({ onSubmit }: { onSubmit: (payload: { pilot_id: string; shots_fired: number; hits: number; damage_dealt: number; kill_credit: number }) => Promise<void> }) => (
    <button
      onClick={async () => {
        const payload = { pilot_id: 'pilot-1', shots_fired: 2, hits: 1, damage_dealt: 1, kill_credit: 0 };
        mockSubmitPilotPerformance(payload);
        await onSubmit(payload);
      }}
    >
      Add Pilot Performance
    </button>
  ),
}));

vi.mock('../../components/EncounterForm', () => ({
  EncounterForm: ({ onSubmit }: { onSubmit: (payload: { encounter_date: string; outcome: 'win' }) => Promise<void> }) => (
    <button onClick={() => onSubmit({ encounter_date: '2026-06-28', outcome: 'win' })}>Record Encounter</button>
  ),
}));

vi.mock('../../components/EncounterList', () => ({
  EncounterList: ({ onOutcomeChange }: { onOutcomeChange: (value?: 'win' | 'loss' | 'draw') => void }) => (
    <button onClick={() => onOutcomeChange('win')}>Filter Win</button>
  ),
}));

import EncountersPage from '../../pages/campaigns/[id]/encounters';

describe('EncountersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQueryEncounters.mockReturnValue({
      data: { encounters: [], total: 0, limit: 20, offset: 0 },
      isLoading: false,
      error: null,
    });
  });

  it('renders and records an encounter', async () => {
    render(<EncountersPage />);

    expect(screen.getByText('Encounters')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Record Encounter' }));

    expect(mockRecordEncounter).toHaveBeenCalled();
    expect(mockRecordEncounter.mock.calls[0][0]).toMatchObject({
      campaignId: 'campaign-1',
      outcome: 'win',
    });
  });

  it('records encounter with explicit pilot performance and applies filter change', async () => {
    render(<EncountersPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Filter Win' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add Pilot Performance' }));
    fireEvent.click(screen.getByRole('button', { name: 'Record Encounter' }));

    expect(mockUseQueryEncounters).toHaveBeenCalled();
    expect(mockSubmitPilotPerformance).toHaveBeenCalled();
    expect(mockRecordEncounter.mock.calls.at(-1)?.[0]?.pilot_performance?.[0]?.pilot_id).toBe('pilot-1');
  });
});
