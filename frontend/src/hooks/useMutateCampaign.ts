import { apiClient } from '../services/api';
import type { Campaign, CampaignStatus } from './useQueryCampaigns';
import { queryClient, useAppMutation } from './useQuery';

interface CreateCampaignInput {
  name: string;
  campaign_notes?: string;
}

interface UpdateCampaignInput {
  id: string;
  name?: string;
  status?: CampaignStatus;
  campaign_notes?: string;
  version: number;
}

export function useMutateCampaign() {
  const createMutation = useAppMutation<Campaign, CreateCampaignInput>({
    mutationKey: ['campaign-create'],
    mutationFn: async (payload) => {
      const response = await apiClient.post<Campaign>('/campaigns', payload);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });

  const updateMutation = useAppMutation<Campaign, UpdateCampaignInput>({
    mutationKey: ['campaign-update'],
    mutationFn: async ({ id, ...payload }) => {
      const response = await apiClient.put<Campaign>(`/campaigns/${id}`, payload);
      return response.data;
    },
    onSuccess: async (campaign) => {
      await queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      await queryClient.invalidateQueries({ queryKey: ['campaign', campaign.id] });
    },
  });

  const deleteMutation = useAppMutation<void, { id: string }>({
    mutationKey: ['campaign-delete'],
    mutationFn: async ({ id }) => {
      await apiClient.delete(`/campaigns/${id}`);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });

  return {
    createCampaign: createMutation,
    updateCampaign: updateMutation,
    deleteCampaign: deleteMutation,
  };
}