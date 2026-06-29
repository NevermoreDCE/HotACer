import { useMemo, useState } from 'react';

interface LoadoutWeapon {
  type: 'Cannon' | 'Missile' | 'Torpedo' | 'Turret';
  quantity: number;
  modifications: string[];
  fired_this_round: number;
}

interface LoadoutUpgrade {
  slot: number;
  type: string;
  modifications: string[];
}

interface LoadoutBuilderProps {
  isSubmitting?: boolean;
  onSubmit: (payload: { weapons: LoadoutWeapon[]; upgrades: LoadoutUpgrade[]; cost_points: number }) => Promise<void> | void;
}

export function LoadoutBuilder({ isSubmitting, onSubmit }: LoadoutBuilderProps) {
  const [weaponType, setWeaponType] = useState<LoadoutWeapon['type']>('Cannon');
  const [weaponQty, setWeaponQty] = useState(1);
  const [upgradeType, setUpgradeType] = useState('Shield Generator');
  const [weapons, setWeapons] = useState<LoadoutWeapon[]>([]);
  const [upgrades, setUpgrades] = useState<LoadoutUpgrade[]>([]);

  const cost = useMemo(() => {
    const weaponCost = weapons.reduce((total, w) => total + w.quantity, 0);
    const upgradeCost = upgrades.length * 2;
    return weaponCost + upgradeCost;
  }, [upgrades.length, weapons]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({ weapons, upgrades, cost_points: cost });
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem' }}>
      <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '0.75rem', display: 'grid', gap: '0.5rem' }}>
        <strong>Weapons</strong>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px auto', gap: '0.5rem' }}>
          <select
            value={weaponType}
            onChange={(e) => setWeaponType(e.target.value as LoadoutWeapon['type'])}
            style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem' }}
          >
            <option>Cannon</option>
            <option>Missile</option>
            <option>Torpedo</option>
            <option>Turret</option>
          </select>
          <input
            type="number"
            min={1}
            value={weaponQty}
            onChange={(e) => setWeaponQty(Number(e.target.value))}
            style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem' }}
          />
          <button
            type="button"
            onClick={() => {
              setWeapons((current) => [
                ...current,
                { type: weaponType, quantity: Math.max(1, weaponQty), modifications: [], fired_this_round: 0 },
              ]);
            }}
            style={{ minHeight: 44, borderRadius: 8, border: '1px solid #94a3b8', background: '#f8fafc' }}
          >
            Add
          </button>
        </div>
      </div>

      <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '0.75rem', display: 'grid', gap: '0.5rem' }}>
        <strong>Upgrades</strong>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.5rem' }}>
          <input
            value={upgradeType}
            onChange={(e) => setUpgradeType(e.target.value)}
            style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem' }}
          />
          <button
            type="button"
            onClick={() => {
              setUpgrades((current) => [
                ...current,
                { slot: current.length + 1, type: upgradeType.trim() || 'Upgrade', modifications: [] },
              ]);
            }}
            style={{ minHeight: 44, borderRadius: 8, border: '1px solid #94a3b8', background: '#f8fafc' }}
          >
            Add
          </button>
        </div>
      </div>

      <p style={{ margin: 0, color: '#334155' }}>Total cost points: {cost}</p>

      <button
        type="submit"
        disabled={isSubmitting}
        style={{ minHeight: 44, border: 'none', borderRadius: 8, background: '#075985', color: '#fff', fontWeight: 600 }}
      >
        {isSubmitting ? 'Saving…' : 'Save Loadout'}
      </button>
    </form>
  );
}
