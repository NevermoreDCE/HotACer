import { useState } from 'react';
import type { CSSProperties } from 'react';

interface DamageTrackerProps {
  shieldsCurrent: number;
  shieldsMax: number;
  hullCurrent: number;
  hullMax: number;
  systemDamage: string[];
  onSave: (payload: { shields_current: number; hull_points_current: number; system_damage: string[] }) => Promise<void> | void;
}

export function DamageTracker({
  shieldsCurrent,
  shieldsMax,
  hullCurrent,
  hullMax,
  systemDamage,
  onSave,
}: DamageTrackerProps) {
  const [shields, setShields] = useState(shieldsCurrent);
  const [hull, setHull] = useState(hullCurrent);
  const [systems, setSystems] = useState(systemDamage.join(', '));

  const buttonStyle: CSSProperties = {
    minHeight: 44,
    minWidth: 44,
    border: '1px solid #94a3b8',
    borderRadius: 8,
    background: '#fff',
  };

  return (
    <section style={{ display: 'grid', gap: '0.75rem' }}>
      <h3 style={{ margin: 0 }}>Damage Tracker</h3>

      <div style={{ display: 'grid', gap: '0.5rem' }}>
        <span>Shields: {shields}/{shieldsMax}</span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" style={buttonStyle} onClick={() => setShields((v) => Math.max(0, v - 1))}>-</button>
          <button type="button" style={buttonStyle} onClick={() => setShields((v) => Math.min(shieldsMax, v + 1))}>+</button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.5rem' }}>
        <span>Hull: {hull}/{hullMax}</span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" style={buttonStyle} onClick={() => setHull((v) => Math.max(0, v - 1))}>-</button>
          <button type="button" style={buttonStyle} onClick={() => setHull((v) => Math.min(hullMax, v + 1))}>+</button>
        </div>
      </div>

      <label style={{ display: 'grid', gap: '0.35rem' }}>
        <span>System damage (comma-separated)</span>
        <input
          value={systems}
          onChange={(e) => setSystems(e.target.value)}
          style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
        />
      </label>

      <button
        type="button"
        onClick={async () => {
          const parsed = systems
            .split(',')
            .map((entry) => entry.trim())
            .filter(Boolean);
          await onSave({
            shields_current: shields,
            hull_points_current: hull,
            system_damage: parsed,
          });
        }}
        style={{ minHeight: 44, border: 'none', borderRadius: 8, background: '#1e3a8a', color: '#fff', fontWeight: 600 }}
      >
        Save Damage State
      </button>
    </section>
  );
}
