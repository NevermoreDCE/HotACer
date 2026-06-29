import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CampaignList } from '../../components/CampaignList';
import { EncounterList } from '../../components/EncounterList';
import { PilotList } from '../../components/PilotList';
import { PilotStatistics } from '../../components/PilotStatistics';
import { ShipList } from '../../components/ShipList';
import { SkillUpgradeForm } from '../../components/SkillUpgradeForm';

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

describe('list and statistics components', () => {
  it('CampaignList renders data and triggers filter/delete callbacks', async () => {
    const onStatusChange = vi.fn();
    const onDeleteCampaign = vi.fn();

    render(
      <CampaignList
        campaigns={[{ id: 'campaign-1', name: 'Echo Base', status: 'active', version: 1 }]}
        selectedStatus={undefined}
        onStatusChange={onStatusChange}
        onDeleteCampaign={onDeleteCampaign}
      />
    );

    expect(screen.getByText('Echo Base')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'active' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onStatusChange).toHaveBeenCalledWith('active');
    expect(onDeleteCampaign).toHaveBeenCalledWith('campaign-1');
  });

  it('PilotList and ShipList render records and support status switching', () => {
    const onPilotStatusChange = vi.fn();
    const onShipStatusChange = vi.fn();

    render(
      <>
        <PilotList
          pilots={[{ id: 'pilot-1', player_name: 'Alice', callsign_number: 1, status: 'active' }]}
          selectedStatus={undefined}
          onStatusChange={onPilotStatusChange}
        />
        <ShipList
          pilotId='pilot-1'
          ships={[
            {
              id: 'ship-1',
              pilot_id: 'pilot-1',
              chassis: 'X-wing',
              shields_current: 4,
              shields_max: 4,
              hull_points_current: 3,
              hull_points_max: 3,
              agility: 3,
              loadout_id: undefined,
              system_damage: [],
              status: 'active',
              version: 1,
            },
          ]}
          selectedStatus={undefined}
          onStatusChange={onShipStatusChange}
        />
      </>
    );

    expect(screen.getByText('#1 Alice')).toBeInTheDocument();
    expect(screen.getByText('X-wing')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'active' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'retired' })[1]);

    expect(onPilotStatusChange).toHaveBeenCalledWith('active');
    expect(onShipStatusChange).toHaveBeenCalledWith('retired');
  });

  it('EncounterList supports outcome filter and renders items', () => {
    const onOutcomeChange = vi.fn();

    render(
      <EncounterList
        encounters={[
          {
            id: 'enc-1',
            campaign_id: 'campaign-1',
            encounter_date: '2026-06-28',
            enemy_type: 'TIE Patrol',
            outcome: 'win',
            pilot_performance: [],
          },
        ]}
        selectedOutcome={undefined}
        onOutcomeChange={onOutcomeChange}
      />
    );

    expect(screen.getByText('2026-06-28')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'win' }));
    expect(onOutcomeChange).toHaveBeenCalledWith('win');
  });

  it('PilotStatistics handles empty and populated data', () => {
    const { rerender } = render(<PilotStatistics data={null} />);
    expect(screen.getByText('No statistics available yet.')).toBeInTheDocument();

    rerender(
      <PilotStatistics
        data={{
          total_encounters: 2,
          wins: 1,
          losses: 1,
          draws: 0,
          total_kills: 3,
          total_damage: 9,
          survival_rate: 50,
        }}
      />
    );

    expect(screen.getByText('Pilot Statistics')).toBeInTheDocument();
    expect(screen.getByText('Average Damage: 4.5')).toBeInTheDocument();
  });

  it('SkillUpgradeForm submits selected skill payload', async () => {
    const onPurchase = vi.fn();

    render(
      <SkillUpgradeForm
        campaignId='campaign-1'
        pilotId='pilot-1'
        pilotVersion={4}
        currentXp={8}
        onPurchase={onPurchase}
      />
    );

    fireEvent.change(screen.getByRole('combobox', { name: 'Skill' }), { target: { value: 'leadership' } });
    fireEvent.click(screen.getByRole('button', { name: 'Purchase Skill' }));

    expect(onPurchase).toHaveBeenCalledWith({
      skill: 'leadership',
      campaignId: 'campaign-1',
      pilotId: 'pilot-1',
      version: 4,
    });
  });
});
