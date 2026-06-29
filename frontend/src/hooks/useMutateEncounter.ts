import { apiClient } from '../services/api';
import { queryClient, useAppMutation } from './useQuery';
import type { Encounter, EncounterOutcome } from './useQueryEncounters';

interface PilotPerformanceInput {
  pilot_id: string;
  shots_fired: number;
  hits: number;
  damage_dealt: number;
  kill_credit: number;
}

interface CreateEncounterInput {
  campaignId: string;
  encounter_date: string;
  enemy_type?: string;
  enemy_count?: number;
  outcome: EncounterOutcome;
  pilot_performance: PilotPerformanceInput[];
  encounter_notes?: string;
}

export function useMutateEncounter() {
  const recordEncounter = useAppMutation<Encounter, CreateEncounterInput>({
    mutationKey: ['encounter-record'],
    mutationFn: async ({ campaignId, ...payload }) => {
      const response = await apiClient.post<Encounter>(`/campaigns/${campaignId}/encounters`, payload);
      return response.data;
    },
    onSuccess: async (encounter) => {
      await queryClient.invalidateQueries({ queryKey: ['encounters', encounter.campaign_id] });
    },
  });

  return {
    recordEncounter,
  };
}
