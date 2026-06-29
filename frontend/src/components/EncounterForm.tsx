import { useState } from 'react';
import type { EncounterOutcome } from '../hooks/useQueryEncounters';

interface EncounterFormValues {
  encounter_date: string;
  enemy_type?: string;
  enemy_count?: number;
  outcome: EncounterOutcome;
}

interface EncounterFormProps {
  isSubmitting?: boolean;
  onSubmit: (values: EncounterFormValues) => Promise<void> | void;
}

export function EncounterForm({ isSubmitting, onSubmit }: EncounterFormProps) {
  const [encounterDate, setEncounterDate] = useState(new Date().toISOString().slice(0, 10));
  const [enemyType, setEnemyType] = useState('');
  const [enemyCount, setEnemyCount] = useState(1);
  const [outcome, setOutcome] = useState<EncounterOutcome>('win');

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await onSubmit({
          encounter_date: encounterDate,
          enemy_type: enemyType.trim() || undefined,
          enemy_count: enemyCount,
          outcome,
        });
      }}
      style={{ display: 'grid', gap: '0.75rem', maxWidth: 680, width: '100%' }}
    >
      <label style={{ display: 'grid', gap: '0.35rem' }}>
        <span>Encounter Date</span>
        <input
          type="date"
          value={encounterDate}
          onChange={(e) => setEncounterDate(e.target.value)}
          style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
        />
      </label>

      <label style={{ display: 'grid', gap: '0.35rem' }}>
        <span>Enemy Type</span>
        <input
          value={enemyType}
          onChange={(e) => setEnemyType(e.target.value)}
          placeholder="Imperial Patrol"
          style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
        />
      </label>

      <label style={{ display: 'grid', gap: '0.35rem' }}>
        <span>Enemy Count</span>
        <input
          type="number"
          min={0}
          value={enemyCount}
          onChange={(e) => setEnemyCount(Number(e.target.value))}
          style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
        />
      </label>

      <label style={{ display: 'grid', gap: '0.35rem' }}>
        <span>Outcome</span>
        <select
          value={outcome}
          onChange={(e) => setOutcome(e.target.value as EncounterOutcome)}
          style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
        >
          <option value="win">Win</option>
          <option value="loss">Loss</option>
          <option value="draw">Draw</option>
        </select>
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        style={{ minHeight: 44, border: 'none', borderRadius: 8, background: '#0f766e', color: '#fff', fontWeight: 600 }}
      >
        {isSubmitting ? 'Recording…' : 'Record Encounter'}
      </button>
    </form>
  );
}
