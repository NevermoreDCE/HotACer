import { useState } from 'react';

interface ShipFormValues {
  chassis: string;
  shields_max: number;
  hull_points_max: number;
  agility: number;
}

interface ShipFormProps {
  isSubmitting?: boolean;
  onSubmit: (values: ShipFormValues) => Promise<void> | void;
}

const chassisOptions = ['X-wing', 'Y-wing', 'A-wing', 'TIE/ln', 'TIE Interceptor'];

export function ShipForm({ isSubmitting, onSubmit }: ShipFormProps) {
  const [chassis, setChassis] = useState(chassisOptions[0] ?? 'X-wing');
  const [shieldsMax, setShieldsMax] = useState(4);
  const [hullMax, setHullMax] = useState(3);
  const [agility, setAgility] = useState(3);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      chassis,
      shields_max: Math.max(0, shieldsMax),
      hull_points_max: Math.max(1, hullMax),
      agility: Math.max(1, agility),
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem', maxWidth: 640, width: '100%' }}>
      <label style={{ display: 'grid', gap: '0.35rem' }}>
        <span>Chassis</span>
        <select
          value={chassis}
          onChange={(e) => setChassis(e.target.value)}
          style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
        >
          {chassisOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <span>Shields</span>
          <input
            type="number"
            min={0}
            value={shieldsMax}
            onChange={(e) => setShieldsMax(Number(e.target.value))}
            style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
          />
        </label>

        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <span>Hull</span>
          <input
            type="number"
            min={1}
            value={hullMax}
            onChange={(e) => setHullMax(Number(e.target.value))}
            style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
          />
        </label>

        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <span>Agility</span>
          <input
            type="number"
            min={1}
            max={5}
            value={agility}
            onChange={(e) => setAgility(Number(e.target.value))}
            style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        style={{ minHeight: 44, border: 'none', borderRadius: 8, background: '#0f766e', color: '#fff', fontWeight: 600 }}
      >
        {isSubmitting ? 'Creating…' : 'Create Ship'}
      </button>
    </form>
  );
}
