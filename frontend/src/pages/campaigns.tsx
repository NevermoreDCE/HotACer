import { useState } from 'react';
import { CampaignForm } from '../components/CampaignForm';
import { CampaignList } from '../components/CampaignList';
import { useMutateCampaign } from '../hooks/useMutateCampaign';
import { type CampaignStatus, useQueryCampaigns } from '../hooks/useQueryCampaigns';
import { AppQueryProvider } from '../hooks/useQuery';

function CampaignsPageContent() {
  const [status, setStatus] = useState<CampaignStatus | undefined>(undefined);
  const campaignQuery = useQueryCampaigns({ status, limit: 20, offset: 0 });
  const { createCampaign, deleteCampaign } = useMutateCampaign();

  return (
    <main style={{ padding: '1rem', maxWidth: 920, margin: '0 auto', display: 'grid', gap: '1.5rem' }}>
      <header>
        <h1 style={{ margin: 0 }}>Campaigns</h1>
        <p style={{ color: '#475569' }}>Create and manage your Heroes of the Aturi Cluster campaigns.</p>
      </header>

      <CampaignForm
        isSubmitting={createCampaign.isPending}
        submitLabel="Create Campaign"
        onSubmit={async (values) => {
          await createCampaign.mutateAsync(values);
        }}
      />

      {campaignQuery.isLoading ? <p>Loading campaigns...</p> : null}
      {campaignQuery.error ? <p style={{ color: '#b91c1c' }}>Failed to load campaigns.</p> : null}

      <CampaignList
        campaigns={campaignQuery.data?.campaigns ?? []}
        selectedStatus={status}
        onStatusChange={setStatus}
        onDeleteCampaign={async (campaignId) => {
          await deleteCampaign.mutateAsync({ id: campaignId });
        }}
      />
    </main>
  );
}

export default function CampaignsPage() {
  return (
    <AppQueryProvider>
      <CampaignsPageContent />
    </AppQueryProvider>
  );
}