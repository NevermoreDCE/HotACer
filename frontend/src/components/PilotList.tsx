export type PilotStatus = 'active' | 'KIA' | 'retired' | 'inactive';

export interface Pilot {
  id: string;
  player_name: string;
  pilot_name?: string;
  callsign_number: number;
  status: PilotStatus;
  faction?: string;
}

interface PilotListProps {
  pilots: Pilot[];
  selectedStatus?: PilotStatus;
  onStatusChange: (status?: PilotStatus) => void;
}

const statuses: Array<PilotStatus | undefined> = [undefined, 'active', 'inactive', 'retired', 'KIA'];

export function PilotList({ pilots, selectedStatus, onStatusChange }: PilotListProps) {
  return (
    <section style={{ display: 'grid', gap: '1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {statuses.map((status) => {
          const selected = selectedStatus === status || (!selectedStatus && !status);
          return (
            <button
              key={status ?? 'all'}
              type="button"
              onClick={() => onStatusChange(status)}
              style={{
                minHeight: 44,
                minWidth: 72,
                borderRadius: 999,
                border: '1px solid #94a3b8',
                background: selected ? '#1e293b' : '#fff',
                color: selected ? '#fff' : '#0f172a',
              }}
            >
              {status ?? 'all'}
            </button>
          );
        })}
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.6rem' }}>
        {pilots.map((pilot) => (
          <li key={pilot.id} style={{ border: '1px solid #dbeafe', borderRadius: 8, padding: '0.65rem 0.8rem' }}>
            <strong>
              #{pilot.callsign_number} {pilot.pilot_name || pilot.player_name}
            </strong>
            <p style={{ margin: '0.3rem 0 0', color: '#475569' }}>
              Player: {pilot.player_name} | Status: {pilot.status}
              {pilot.faction ? ` | Faction: ${pilot.faction}` : ''}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}