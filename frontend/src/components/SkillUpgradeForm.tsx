import { useState } from 'react';

type SkillType = 'pilot_skill' | 'gunnery' | 'tactics' | 'leadership';

interface SkillUpgradeFormProps {
  campaignId: string;
  pilotId: string;
  pilotVersion: number;
  currentXp: number;
  isSubmitting?: boolean;
  onPurchase: (payload: { skill: SkillType; campaignId: string; pilotId: string; version: number }) => Promise<void> | void;
}

const skillLabels: Record<SkillType, string> = {
  pilot_skill: 'Pilot Skill',
  gunnery: 'Gunnery',
  tactics: 'Tactics',
  leadership: 'Leadership',
};

export function SkillUpgradeForm({
  campaignId,
  pilotId,
  pilotVersion,
  currentXp,
  isSubmitting,
  onPurchase,
}: SkillUpgradeFormProps) {
  const [skill, setSkill] = useState<SkillType>('gunnery');

  return (
    <section style={{ display: 'grid', gap: '0.6rem', border: '1px solid #dbeafe', borderRadius: 8, padding: '0.75rem' }}>
      <h3 style={{ margin: 0 }}>Skill Upgrade</h3>
      <p style={{ margin: 0, color: '#475569' }}>Current XP: {currentXp}</p>

      <label style={{ display: 'grid', gap: '0.35rem' }}>
        <span>Skill</span>
        <select
          value={skill}
          onChange={(e) => setSkill(e.target.value as SkillType)}
          style={{ minHeight: 44, border: '1px solid #cbd5e1', borderRadius: 8, padding: '0.5rem 0.75rem' }}
        >
          {(Object.keys(skillLabels) as SkillType[]).map((value) => (
            <option key={value} value={value}>
              {skillLabels[value]}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        disabled={isSubmitting}
        onClick={async () => {
          await onPurchase({
            skill,
            campaignId,
            pilotId,
            version: pilotVersion,
          });
        }}
        style={{ minHeight: 44, border: 'none', borderRadius: 8, background: '#0f766e', color: '#fff', fontWeight: 600 }}
      >
        {isSubmitting ? 'Purchasing…' : 'Purchase Skill'}
      </button>
    </section>
  );
}
