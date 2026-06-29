import type { Encounter, EncounterOutcome } from '../hooks/useQueryEncounters';

interface EncounterListProps {
  encounters: Encounter[];
  selectedOutcome?: EncounterOutcome;
  onOutcomeChange: (outcome?: EncounterOutcome) => void;
}

const outcomes: Array<EncounterOutcome | undefined> = [undefined, 'win', 'loss', 'draw'];

export function EncounterList({ encounters, selectedOutcome, onOutcomeChange }: EncounterListProps) {
  return (
    <section style={{ display: 'grid', gap: '0.75rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {outcomes.map((outcome) => {
          const active = selectedOutcome === outcome || (!selectedOutcome && !outcome);
          return (
            <button
              key={outcome ?? 'all'}
              type="button"
              onClick={() => onOutcomeChange(outcome)}
              style={{ minHeight: 44, borderRadius: 999, border: '1px solid #94a3b8', padding: '0 0.75rem', background: active ? '#0f172a' : '#fff', color: active ? '#fff' : '#0f172a' }}
            >
              {outcome ?? 'all'}
            </button>
          );
        })}
      </div>

      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.5rem' }}>
        {encounters.map((encounter) => (
          <li key={encounter.id} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '0.6rem 0.75rem' }}>
            <strong>{encounter.encounter_date}</strong>
            <p style={{ margin: '0.3rem 0', color: '#475569' }}>
              {encounter.enemy_type ?? 'Unknown enemy'} | Outcome: {encounter.outcome}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
