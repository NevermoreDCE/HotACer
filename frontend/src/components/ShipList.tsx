import Link from 'next/link';
import type { Ship, ShipStatus } from '../hooks/useQueryShips';

interface ShipListProps {
  pilotId: string;
  ships: Ship[];
  selectedStatus?: ShipStatus;
  onStatusChange: (status?: ShipStatus) => void;
}

const statuses: Array<ShipStatus | undefined> = [undefined, 'active', 'destroyed', 'retired'];

export function ShipList({ pilotId, ships, selectedStatus, onStatusChange }: ShipListProps) {
  return (
    <section style={{ display: 'grid', gap: '0.75rem' }}>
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
                borderRadius: 999,
                border: '1px solid #94a3b8',
                background: selected ? '#0f172a' : '#fff',
                color: selected ? '#fff' : '#0f172a',
                padding: '0 0.8rem',
              }}
            >
              {status ?? 'all'}
            </button>
          );
        })}
      </div>

      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.5rem' }}>
        {ships.map((ship) => (
          <li key={ship.id} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '0.65rem 0.75rem' }}>
            <strong>{ship.chassis}</strong>
            <p style={{ margin: '0.3rem 0', color: '#475569' }}>
              Shields {ship.shields_current}/{ship.shields_max} | Hull {ship.hull_points_current}/{ship.hull_points_max}
            </p>
            <Link href={`/pilots/${pilotId}/ships/${ship.id}`}>Open ship details</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
