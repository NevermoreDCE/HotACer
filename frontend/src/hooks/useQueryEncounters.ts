import { useMemo } from 'react';
import { apiClient } from '../services/api';
import { useAppQuery } from './useQuery';

export type EncounterOutcome = 'win' | 'loss' | 'draw';

export interface Encounter {
  id: string;
  campaign_id: string;
  encounter_date: string;
  enemy_type?: string;
  enemy_count?: number;
  outcome: EncounterOutcome;
  pilot_performance: Array<{
    pilot_id: string;
    shots_fired: number;
    hits: number;
    damage_dealt: number;
    kill_credit: number;
  }>;
}

interface EncounterListResponse {
  encounters: Encounter[];
  total: number;
  limit: number;
  offset: number;
}

interface EncounterFilters {
  start_date?: string;
  end_date?: string;
  enemy_type?: string;
  outcome?: EncounterOutcome;
}

export function useQueryEncounters(campaignId: string, filters?: EncounterFilters) {
  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filters?.start_date) params.set('start_date', filters.start_date);
    if (filters?.end_date) params.set('end_date', filters.end_date);
    if (filters?.enemy_type) params.set('enemy_type', filters.enemy_type);
    if (filters?.outcome) params.set('outcome', filters.outcome);
    return params.toString();
  }, [filters?.end_date, filters?.enemy_type, filters?.outcome, filters?.start_date]);

  return useAppQuery<EncounterListResponse>({
    queryKey: ['encounters', campaignId, filters ?? {}],
    enabled: Boolean(campaignId),
    queryFn: async () => {
      const path = queryString
        ? `/campaigns/${campaignId}/encounters?${queryString}`
        : `/campaigns/${campaignId}/encounters`;
      const response = await apiClient.get<EncounterListResponse>(path);
      return response.data;
    },
  });
}
