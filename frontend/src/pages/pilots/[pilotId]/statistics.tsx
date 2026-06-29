import { useMemo } from 'react';
import { useRouter } from 'next/router';
import { PilotStatistics } from '../../../components/PilotStatistics';
import { AppQueryProvider, useAppQuery } from '../../../hooks/useQuery';
import { apiClient } from '../../../services/api';

interface PilotStatsResponse {
  total_encounters: number;
  wins: number;
  losses: number;
  draws: number;
  total_kills: number;
  total_damage: number;
  survival_rate: number;
}

function PilotStatisticsPageContent() {
  const router = useRouter();
  const pilotId = useMemo(() => {
    const value = router.query['pilotId'];
    return typeof value === 'string' ? value : '';
  }, [router.query]);

  const statsQuery = useAppQuery<PilotStatsResponse>({
    queryKey: ['pilot-statistics', pilotId],
    enabled: Boolean(pilotId),
    queryFn: async () => {
      const response = await apiClient.get<PilotStatsResponse>(`/pilots/${pilotId}/statistics`);
      return response.data;
    },
  });

  return (
    <main style={{ padding: '1rem', maxWidth: 840, margin: '0 auto', display: 'grid', gap: '1rem' }}>
      <header>
        <h1 style={{ margin: 0 }}>Pilot Performance</h1>
        <p style={{ margin: '0.35rem 0 0', color: '#475569' }}>Review encounter outcomes, damage throughput, and survival rate.</p>
      </header>

      {statsQuery.isLoading ? <p>Loading statistics...</p> : null}
      {statsQuery.error ? <p style={{ color: '#b91c1c' }}>Failed to load statistics.</p> : null}
      <PilotStatistics data={statsQuery.data ?? null} />
    </main>
  );
}

export default function PilotStatisticsPage() {
  return (
    <AppQueryProvider>
      <PilotStatisticsPageContent />
    </AppQueryProvider>
  );
}
