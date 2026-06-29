import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { PilotForm } from '../../components/PilotForm';
import { PilotList, type Pilot, type PilotStatus } from '../../components/PilotList';
import { AppQueryProvider, queryClient, useAppMutation, useAppQuery } from '../../hooks/useQuery';
import { apiClient } from '../../services/api';

interface PilotsResponse {
  pilots: Pilot[];
  total: number;
  limit: number;
  offset: number;
}

function CampaignDetailContent() {
  const router = useRouter();
  const campaignId = useMemo(() => {
    const value = router.query['id'];
    return typeof value === 'string' ? value : '';
  }, [router.query]);

  const [status, setStatus] = useState<PilotStatus | undefined>(undefined);

  const pilotQuery = useAppQuery<PilotsResponse>({
    queryKey: ['campaign-pilots', campaignId, status],
    enabled: Boolean(campaignId),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      const query = params.toString();
      const path = query
        ? `/campaigns/${campaignId}/pilots?${query}`
        : `/campaigns/${campaignId}/pilots`;
      const response = await apiClient.get<PilotsResponse>(path);
      return response.data;
    },
  });

  const addPilot = useAppMutation<Pilot, { player_name: string; pilot_name?: string; faction?: string }>({
    mutationKey: ['campaign-pilot-create', campaignId],
    mutationFn: async (payload) => {
      const response = await apiClient.post<Pilot>(`/campaigns/${campaignId}/pilots`, payload);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['campaign-pilots', campaignId] });
    },
  });

  return (
    <main style={{ padding: '1rem', maxWidth: 920, margin: '0 auto', display: 'grid', gap: '1.5rem' }}>
      <header>
        <h1 style={{ margin: 0 }}>Campaign Pilots</h1>
        <p style={{ color: '#475569' }}>Manage pilot roster and status for this campaign.</p>
      </header>

      <PilotForm
        isSubmitting={addPilot.isPending}
        onSubmit={async (values) => {
          await addPilot.mutateAsync(values);
        }}
      />

      {pilotQuery.isLoading ? <p>Loading pilots...</p> : null}
      {pilotQuery.error ? <p style={{ color: '#b91c1c' }}>Failed to load pilots.</p> : null}

      <PilotList
        pilots={pilotQuery.data?.pilots ?? []}
        selectedStatus={status}
        onStatusChange={setStatus}
      />
    </main>
  );
}

export default function CampaignDetailPage() {
  return (
    <AppQueryProvider>
      <CampaignDetailContent />
    </AppQueryProvider>
  );
}