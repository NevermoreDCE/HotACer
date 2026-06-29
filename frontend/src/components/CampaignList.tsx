import Link from 'next/link';
import type { Campaign, CampaignStatus } from '../hooks/useQueryCampaigns';

interface CampaignListProps {
  campaigns: Campaign[];
  selectedStatus?: CampaignStatus;
  onStatusChange: (status?: CampaignStatus) => void;
  onDeleteCampaign: (campaignId: string) => Promise<void> | void;
}

const statuses: Array<CampaignStatus | undefined> = [undefined, 'active', 'paused', 'completed'];

export function CampaignList({ campaigns, selectedStatus, onStatusChange, onDeleteCampaign }: CampaignListProps) {
  return (
    <section style={{ display: 'grid', gap: '1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {statuses.map((status) => {
          const isActive = selectedStatus === status || (!selectedStatus && !status);
          return (
            <button
              key={status ?? 'all'}
              type="button"
              onClick={() => onStatusChange(status)}
              style={{
                minHeight: 44,
                minWidth: 72,
                padding: '0.5rem 0.75rem',
                borderRadius: 999,
                border: '1px solid #cbd5e1',
                background: isActive ? '#134e4a' : '#ffffff',
                color: isActive ? '#ffffff' : '#0f172a',
              }}
            >
              {status ?? 'all'}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {campaigns.map((campaign) => (
          <article
            key={campaign.id}
            style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '0.8rem 0.9rem', background: '#fff' }}
          >
            <h3 style={{ margin: 0, fontSize: '1rem' }}>{campaign.name}</h3>
            <p style={{ margin: '0.4rem 0', color: '#475569' }}>Status: {campaign.status}</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Link href={`/campaigns/${campaign.id}`} style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>
                View Details
              </Link>
              <button
                type="button"
                onClick={() => onDeleteCampaign(campaign.id)}
                style={{ minHeight: 44, border: '1px solid #dc2626', background: '#fff1f2', color: '#b91c1c' }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}