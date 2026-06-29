import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { EncounterForm } from '../../../components/EncounterForm';
import { EncounterList } from '../../../components/EncounterList';
import { PilotPerformanceForm } from '../../../components/PilotPerformanceForm';
import { useMutateEncounter } from '../../../hooks/useMutateEncounter';
import { type EncounterOutcome, useQueryEncounters } from '../../../hooks/useQueryEncounters';
import { AppQueryProvider } from '../../../hooks/useQuery';

function EncountersPageContent() {
  const router = useRouter();
  const campaignId = useMemo(() => {
    const value = router.query['id'];
    return typeof value === 'string' ? value : '';
  }, [router.query]);

  const [selectedOutcome, setSelectedOutcome] = useState<EncounterOutcome | undefined>(undefined);
  const [pilotPerformance, setPilotPerformance] = useState<Array<{
    pilot_id: string;
    shots_fired: number;
    hits: number;
    damage_dealt: number;
    kill_credit: number;
  }>>([]);

  const encountersQuery = useQueryEncounters(campaignId, {
    ...(selectedOutcome ? { outcome: selectedOutcome } : {}),
  });
  const { recordEncounter } = useMutateEncounter();

  return (
    <main style={{ padding: '1rem', maxWidth: 920, margin: '0 auto', display: 'grid', gap: '1rem' }}>
      <header>
        <h1 style={{ margin: 0 }}>Encounters</h1>
        <p style={{ margin: '0.35rem 0 0', color: '#475569' }}>Record battle outcomes and review campaign encounter history.</p>
      </header>

      <PilotPerformanceForm
        onSubmit={async (values) => {
          setPilotPerformance((current) => [...current, values]);
        }}
      />

      <EncounterForm
        isSubmitting={recordEncounter.isPending}
        onSubmit={async (values) => {
          if (!campaignId) return;
          await recordEncounter.mutateAsync({
            campaignId,
            ...values,
            pilot_performance: pilotPerformance.length > 0 ? pilotPerformance : [
              {
                pilot_id: 'pilot-placeholder',
                shots_fired: 0,
                hits: 0,
                damage_dealt: 0,
                kill_credit: 0,
              },
            ],
          });
          setPilotPerformance([]);
        }}
      />

      <EncounterList
        encounters={encountersQuery.data?.encounters ?? []}
        selectedOutcome={selectedOutcome}
        onOutcomeChange={setSelectedOutcome}
      />
    </main>
  );
}

export default function EncountersPage() {
  return (
    <AppQueryProvider>
      <EncountersPageContent />
    </AppQueryProvider>
  );
}
