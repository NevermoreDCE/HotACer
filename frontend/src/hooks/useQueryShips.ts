import { useMemo } from 'react';
import { apiClient } from '../services/api';
import { useAppQuery } from './useQuery';

export type ShipStatus = 'active' | 'destroyed' | 'retired';

export interface Ship {
  id: string;
  pilot_id: string;
  chassis: string;
  shields_current: number;
  shields_max: number;
  hull_points_current: number;
  hull_points_max: number;
  agility: number;
  loadout_id?: string;
  system_damage: string[];
  status: ShipStatus;
  version: number;
}

interface ShipListResponse {
  ships: Ship[];
  total: number;
  limit: number;
  offset: number;
}

export function useQueryShips(pilotId: string, filters?: { status?: ShipStatus }) {
  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (filters?.status) {
      params.set('status', filters.status);
    }
    return params.toString();
  }, [filters?.status]);

  return useAppQuery<ShipListResponse>({
    queryKey: ['ships', pilotId, filters ?? {}],
    enabled: Boolean(pilotId),
    queryFn: async () => {
      const path = queryParams
        ? `/pilots/${pilotId}/ships?${queryParams}`
        : `/pilots/${pilotId}/ships`;
      const response = await apiClient.get<ShipListResponse>(path);
      return response.data;
    },
  });
}
