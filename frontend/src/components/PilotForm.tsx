import { useState } from 'react';

interface PilotFormValues {
  player_name: string;
  pilot_name?: string;
  faction?: string;
}

interface PilotFormProps {
  isSubmitting?: boolean;
  onSubmit: (values: PilotFormValues) => Promise<void> | void;
}

export function PilotForm({ isSubmitting, onSubmit }: PilotFormProps) {
  const [playerName, setPlayerName] = useState('');
  const [pilotName, setPilotName] = useState('');
  const [faction, setFaction] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!playerName.trim()) {
      setError('Player name is required.');
      return;
    }

    setError(null);
    await onSubmit({
      player_name: playerName.trim(),
      pilot_name: pilotName.trim() || undefined,
      faction: faction.trim() || undefined,
    });

    setPilotName('');
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem', maxWidth: 560, width: '100%' }}>
      <label style={{ display: 'grid', gap: '0.4rem' }}>
        <span>Player Name</span>
        <input
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          style={{ minHeight: 44, padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1' }}
        />
      </label>

      <label style={{ display: 'grid', gap: '0.4rem' }}>
        <span>Pilot Name</span>
        <input
          value={pilotName}
          onChange={(e) => setPilotName(e.target.value)}
          style={{ minHeight: 44, padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1' }}
        />
      </label>

      <label style={{ display: 'grid', gap: '0.4rem' }}>
        <span>Faction</span>
        <input
          value={faction}
          onChange={(e) => setFaction(e.target.value)}
          style={{ minHeight: 44, padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1' }}
        />
      </label>

      {error ? <p style={{ color: '#b91c1c', margin: 0 }}>{error}</p> : null}

      <button
        type="submit"
        disabled={isSubmitting}
        style={{ minHeight: 44, border: 'none', borderRadius: 8, background: '#075985', color: '#fff', fontWeight: 600 }}
      >
        {isSubmitting ? 'Adding…' : 'Add Pilot'}
      </button>
    </form>
  );
}