import { apiClient } from '../services/api';
import type { Ship } from './useQueryShips';
import { queryClient, useAppMutation } from './useQuery';

interface CreateShipInput {
  pilotId: string;
  chassis: string;
  shields_max: number;
  hull_points_max: number;
  agility: number;
}

interface UpdateShipInput {
  pilotId: string;
  shipId: string;
  shields_current?: number;
  hull_points_current?: number;
  system_damage?: string[];
  loadout_id?: string;
  status?: 'active' | 'destroyed' | 'retired';
  version: number;
}

export function useMutateShip() {
  const createShip = useAppMutation<Ship, CreateShipInput>({
    mutationKey: ['ship-create'],
    mutationFn: async ({ pilotId, ...payload }) => {
      const response = await apiClient.post<Ship>(`/pilots/${pilotId}/ships`, payload);
      return response.data;
    },
    onSuccess: async (ship) => {
      await queryClient.invalidateQueries({ queryKey: ['ships', ship.pilot_id] });
    },
  });

  const updateShip = useAppMutation<Ship, UpdateShipInput>({
    mutationKey: ['ship-update'],
    mutationFn: async ({ pilotId, shipId, ...payload }) => {
      const response = await apiClient.put<Ship>(`/pilots/${pilotId}/ships/${shipId}`, payload);
      return response.data;
    },
    onSuccess: async (ship) => {
      await queryClient.invalidateQueries({ queryKey: ['ships', ship.pilot_id] });
      await queryClient.invalidateQueries({ queryKey: ['ship', ship.id] });
    },
  });

  return {
    createShip,
    updateShip,
  };
}
