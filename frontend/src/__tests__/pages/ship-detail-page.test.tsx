import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockCreateShip, mockUpdateShip, mockUseQueryShips, mockGenericMutation } = vi.hoisted(() => ({
  mockCreateShip: vi.fn(),
  mockUpdateShip: vi.fn(),
  mockUseQueryShips: vi.fn(),
  mockGenericMutation: vi.fn(),
}));

vi.mock('next/router', () => ({
  useRouter: () => ({ query: { pilotId: 'pilot-1', shipId: 'ship-1', campaignId: 'campaign-1' } }),
}));

vi.mock('../../hooks/useQuery', () => ({
  AppQueryProvider: ({ children }: { children: React.ReactNode }) => children,
  useAppMutation: () => ({ isPending: false, mutateAsync: mockGenericMutation }),
}));

vi.mock('../../hooks/useQueryShips', () => ({
  useQueryShips: mockUseQueryShips,
}));

vi.mock('../../hooks/useMutateShip', () => ({
  useMutateShip: () => ({
    createShip: { isPending: false, mutateAsync: mockCreateShip },
    updateShip: { isPending: false, mutateAsync: mockUpdateShip },
  }),
}));

vi.mock('../../components/ShipForm', () => ({
  ShipForm: ({ onSubmit }: { onSubmit: (payload: { chassis: string; shields_max: number; hull_points_max: number; agility: number }) => Promise<void> }) => (
    <button onClick={() => onSubmit({ chassis: 'X-wing', shields_max: 4, hull_points_max: 3, agility: 3 })}>Create Ship</button>
  ),
}));

vi.mock('../../components/ShipList', () => ({
  ShipList: () => <div>Ship List</div>,
}));

vi.mock('../../components/DamageTracker', () => ({
  DamageTracker: ({ onSave }: { onSave: (payload: { shields_current: number; hull_points_current: number; system_damage: string[] }) => Promise<void> }) => (
    <button onClick={() => onSave({ shields_current: 3, hull_points_current: 2, system_damage: [] })}>Save Damage</button>
  ),
}));

vi.mock('../../components/LoadoutBuilder', () => ({
  LoadoutBuilder: ({ onSubmit }: { onSubmit: (payload: { weapons: unknown[]; upgrades: unknown[]; cost_points: number }) => Promise<void> }) => (
    <button onClick={() => onSubmit({ weapons: [], upgrades: [], cost_points: 1 })}>Save Loadout</button>
  ),
}));

vi.mock('../../components/SkillUpgradeForm', () => ({
  SkillUpgradeForm: ({ onPurchase }: { onPurchase: (payload: { skill: string; campaignId: string; pilotId: string; version: number }) => Promise<void> }) => (
    <button onClick={() => onPurchase({ skill: 'gunnery', campaignId: 'campaign-1', pilotId: 'pilot-1', version: 1 })}>Purchase Skill</button>
  ),
}));

import ShipDetailPage from '../../pages/pilots/[pilotId]/ships/[shipId]';

describe('ShipDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQueryShips.mockReturnValue({
      data: {
        ships: [
          {
            id: 'ship-1',
            pilot_id: 'pilot-1',
            chassis: 'X-wing',
            shields_current: 4,
            shields_max: 4,
            hull_points_current: 3,
            hull_points_max: 3,
            agility: 3,
            loadout_id: undefined,
            system_damage: [],
            status: 'active',
            version: 1,
          },
        ],
        total: 1,
        limit: 20,
        offset: 0,
      },
      isLoading: false,
      error: null,
    });
  });

  it('renders and wires ship mutation actions', async () => {
    render(<ShipDetailPage />);

    expect(screen.getByText('Ship Configuration')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Create Ship' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Damage' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Loadout' }));
    fireEvent.click(screen.getByRole('button', { name: 'Purchase Skill' }));

    expect(mockCreateShip).toHaveBeenCalledWith({
      pilotId: 'pilot-1',
      chassis: 'X-wing',
      shields_max: 4,
      hull_points_max: 3,
      agility: 3,
    });

    expect(mockUpdateShip).toHaveBeenCalledWith({
      pilotId: 'pilot-1',
      shipId: 'ship-1',
      version: 1,
      shields_current: 3,
      hull_points_current: 2,
      system_damage: [],
    });

    expect(mockGenericMutation).toHaveBeenCalled();
  });

  it('renders without detail panel when selected ship is missing', () => {
    mockUseQueryShips.mockReturnValueOnce({
      data: { ships: [], total: 0, limit: 20, offset: 0 },
      isLoading: false,
      error: null,
    });

    render(<ShipDetailPage />);

    expect(screen.getByText('Ship Configuration')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save Damage' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Save Loadout' })).toBeNull();
  });
});
