import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { DamageTracker } from '../../../../components/DamageTracker';
import { LoadoutBuilder } from '../../../../components/LoadoutBuilder';
import { ShipForm } from '../../../../components/ShipForm';
import { ShipList } from '../../../../components/ShipList';
import { SkillUpgradeForm } from '../../../../components/SkillUpgradeForm';
import { useMutateShip } from '../../../../hooks/useMutateShip';
import { type ShipStatus, useQueryShips } from '../../../../hooks/useQueryShips';
import { AppQueryProvider, useAppMutation } from '../../../../hooks/useQuery';
import { apiClient } from '../../../../services/api';

function ShipDetailContent() {
  const router = useRouter();
  const pilotId = useMemo(() => {
    const value = router.query['pilotId'];
    return typeof value === 'string' ? value : '';
  }, [router.query]);
  const shipId = useMemo(() => {
    const value = router.query['shipId'];
    return typeof value === 'string' ? value : '';
  }, [router.query]);

  const [status, setStatus] = useState<ShipStatus | undefined>(undefined);
  const shipsQuery = useQueryShips(pilotId, { status });
  const { createShip, updateShip } = useMutateShip();

  const selectedShip = useMemo(
    () => shipsQuery.data?.ships.find((ship) => ship.id === shipId),
    [shipId, shipsQuery.data?.ships]
  );

  const saveLoadout = useAppMutation<void, { weapons: unknown[]; upgrades: unknown[]; cost_points: number }>({
    mutationKey: ['loadout-save', shipId],
    mutationFn: async (payload) => {
      if (!shipId) return;
      await apiClient.post(`/ships/${shipId}/loadouts`, payload);
    },
  });

  const purchaseSkill = useAppMutation<void, { skill: string; campaignId: string; pilotId: string; version: number }>({
    mutationKey: ['skill-purchase', pilotId],
    mutationFn: async ({ pilotId: targetPilotId, campaignId, skill, version }) => {
      await apiClient.put(`/pilots/${targetPilotId}/skills?campaignId=${campaignId}`, {
        skill,
        version,
      });
    },
  });

  return (
    <main style={{ padding: '1rem', maxWidth: 960, margin: '0 auto', display: 'grid', gap: '1rem' }}>
      <header>
        <h1 style={{ margin: 0 }}>Ship Configuration</h1>
        <p style={{ margin: '0.4rem 0 0', color: '#475569' }}>
          Create ships, configure loadouts, and track ongoing damage for this pilot.
        </p>
      </header>

      <ShipForm
        isSubmitting={createShip.isPending}
        onSubmit={async (values) => {
          if (!pilotId) return;
          await createShip.mutateAsync({ pilotId, ...values });
        }}
      />

      <ShipList
        pilotId={pilotId}
        ships={shipsQuery.data?.ships ?? []}
        selectedStatus={status}
        onStatusChange={setStatus}
      />

      {selectedShip ? (
        <section style={{ display: 'grid', gap: '1rem', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1rem' }}>
          <h2 style={{ margin: 0 }}>{selectedShip.chassis}</h2>

          <DamageTracker
            shieldsCurrent={selectedShip.shields_current}
            shieldsMax={selectedShip.shields_max}
            hullCurrent={selectedShip.hull_points_current}
            hullMax={selectedShip.hull_points_max}
            systemDamage={selectedShip.system_damage}
            onSave={async (payload) => {
              await updateShip.mutateAsync({
                pilotId,
                shipId: selectedShip.id,
                version: selectedShip.version,
                ...payload,
              });
            }}
          />

          <LoadoutBuilder
            isSubmitting={saveLoadout.isPending}
            onSubmit={async (payload) => {
              await saveLoadout.mutateAsync(payload);
            }}
          />

          <SkillUpgradeForm
            pilotId={pilotId}
            campaignId={(router.query['campaignId'] as string) ?? ''}
            pilotVersion={1}
            currentXp={0}
            isSubmitting={purchaseSkill.isPending}
            onPurchase={async (payload) => {
              await purchaseSkill.mutateAsync(payload);
            }}
          />
        </section>
      ) : null}
    </main>
  );
}

export default function ShipDetailPage() {
  return (
    <AppQueryProvider>
      <ShipDetailContent />
    </AppQueryProvider>
  );
}
