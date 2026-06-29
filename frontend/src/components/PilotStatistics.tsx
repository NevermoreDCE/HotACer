interface PilotStatisticsData {
  total_encounters: number;
  wins: number;
  losses: number;
  draws: number;
  total_kills: number;
  total_damage: number;
  survival_rate: number;
}

interface PilotStatisticsProps {
  data: PilotStatisticsData | null;
}

export function PilotStatistics({ data }: PilotStatisticsProps) {
  if (!data) {
    return <p>No statistics available yet.</p>;
  }

  const averageDamage = data.total_encounters > 0
    ? Math.round((data.total_damage / data.total_encounters) * 100) / 100
    : 0;

  return (
    <section style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '0.9rem', display: 'grid', gap: '0.4rem' }}>
      <h2 style={{ margin: 0 }}>Pilot Statistics</h2>
      <p style={{ margin: 0 }}>Encounters: {data.total_encounters}</p>
      <p style={{ margin: 0 }}>Wins / Losses / Draws: {data.wins} / {data.losses} / {data.draws}</p>
      <p style={{ margin: 0 }}>Kill Count: {data.total_kills}</p>
      <p style={{ margin: 0 }}>Survival Rate: {data.survival_rate}%</p>
      <p style={{ margin: 0 }}>Average Damage: {averageDamage}</p>
    </section>
  );
}
