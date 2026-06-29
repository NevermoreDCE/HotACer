import { useState } from 'react';

interface PilotPerformanceValues {
  pilot_id: string;
  shots_fired: number;
  hits: number;
  damage_dealt: number;
  kill_credit: number;
}

interface PilotPerformanceFormProps {
  defaultPilotId?: string;
  onSubmit: (values: PilotPerformanceValues) => Promise<void> | void;
}

export function PilotPerformanceForm({ defaultPilotId = '', onSubmit }: PilotPerformanceFormProps) {
  const [pilotId, setPilotId] = useState(defaultPilotId);
  const [shotsFired, setShotsFired] = useState(0);
  const [hits, setHits] = useState(0);
  const [damageDealt, setDamageDealt] = useState(0);
  const [killCredit, setKillCredit] = useState(0);

  function stepper(label: string, value: number, setter: (value: number) => void) {
    return (
      <div style={{ display: 'grid', gap: '0.35rem' }}>
        <span>{label}: {value}</span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" onClick={() => setter(Math.max(0, value - 1))} style={{ minHeight: 44, minWidth: 44 }}>-</button>
          <button type="button" onClick={() => setter(value + 1)} style={{ minHeight: 44, minWidth: 44 }}>+</button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await onSubmit({
          pilot_id: pilotId,
          shots_fired: shotsFired,
          hits,
          damage_dealt: damageDealt,
          kill_credit: killCredit,
        });
      }}
      style={{ display: 'grid', gap: '0.75rem' }}
    >
      <label style={{ display: 'grid', gap: '0.35rem' }}>
        <span>Pilot ID</span>
        <input
          value={pilotId}
          onChange={(e) => setPilotId(e.target.value)}
          style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
        />
      </label>

      {stepper('Shots Fired', shotsFired, setShotsFired)}
      {stepper('Hits', hits, setHits)}
      {stepper('Damage Dealt', damageDealt, setDamageDealt)}
      {stepper('Kill Credit', killCredit, setKillCredit)}

      <button type="submit" style={{ minHeight: 44, border: 'none', borderRadius: 8, background: '#1e3a8a', color: '#fff' }}>
        Add Pilot Performance
      </button>
    </form>
  );
}
