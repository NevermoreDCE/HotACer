import { useState } from 'react';

interface CampaignFormValues {
  name: string;
  campaign_notes?: string;
}

interface CampaignFormProps {
  initialValues?: CampaignFormValues;
  isSubmitting?: boolean;
  submitLabel?: string;
  onSubmit: (values: CampaignFormValues) => Promise<void> | void;
}

export function CampaignForm({
  initialValues,
  isSubmitting,
  submitLabel = 'Save Campaign',
  onSubmit,
}: CampaignFormProps) {
  const [name, setName] = useState(initialValues?.name ?? '');
  const [notes, setNotes] = useState(initialValues?.campaign_notes ?? '');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Campaign name is required.');
      return;
    }

    setError(null);
    await onSubmit({
      name: name.trim(),
      campaign_notes: notes.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem', maxWidth: 560, width: '100%' }}>
      <label style={{ display: 'grid', gap: '0.4rem' }}>
        <span>Campaign Name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Bespin Run v1"
          style={{ minHeight: 44, padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1' }}
        />
      </label>

      <label style={{ display: 'grid', gap: '0.4rem' }}>
        <span>Campaign Notes</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional notes"
          rows={4}
          style={{ minHeight: 120, padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1' }}
        />
      </label>

      {error ? <p style={{ color: '#b91c1c', margin: 0 }}>{error}</p> : null}

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          minHeight: 44,
          borderRadius: 8,
          border: 'none',
          background: '#0f766e',
          color: '#fff',
          padding: '0.65rem 1rem',
          fontWeight: 600,
        }}
      >
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}