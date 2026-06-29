import { useMemo } from 'react';
import { apiClient } from '../services/api';
import { useAppQuery } from './useQuery';

export type CampaignStatus = 'active' | 'paused' | 'completed';

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  campaign_notes?: string;
  version: number;
}

interface CampaignListResponse {
  campaigns: Campaign[];
  total: number;
  limit: number;
  offset: number;
}

export function useQueryCampaigns(filters?: {
  status?: CampaignStatus;
  limit?: number;
  offset?: number;
}) {
  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.limit !== undefined) params.set('limit', String(filters.limit));
    if (filters?.offset !== undefined) params.set('offset', String(filters.offset));
    return params.toString();
  }, [filters?.limit, filters?.offset, filters?.status]);

  return useAppQuery<CampaignListResponse>({
    queryKey: ['campaigns', filters ?? {}],
    queryFn: async () => {
      const path = queryParams ? `/campaigns?${queryParams}` : '/campaigns';
      const response = await apiClient.get<CampaignListResponse>(path);
      return response.data;
    },
  });
}