import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { CampaignForm } from '../../components/CampaignForm';

describe('CampaignForm', () => {
  it('renders campaign fields', () => {
    render(React.createElement(CampaignForm, { onSubmit: () => undefined }));

    expect(screen.getByText('Campaign Name')).toBeInTheDocument();
    expect(screen.getByText('Campaign Notes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Campaign' })).toBeInTheDocument();
  });

  it('shows validation error when campaign name is missing', async () => {
    render(React.createElement(CampaignForm, { onSubmit: () => undefined }));

    fireEvent.click(screen.getByRole('button', { name: 'Save Campaign' }));

    expect(await screen.findByText('Campaign name is required.')).toBeInTheDocument();
  });

  it('submits sanitized values', async () => {
    const onSubmit = vi.fn();
    render(React.createElement(CampaignForm, { onSubmit, submitLabel: 'Create Campaign' }));

    fireEvent.change(screen.getByPlaceholderText('Bespin Run v1'), { target: { value: '  Echo Base  ' } });
    fireEvent.change(screen.getByPlaceholderText('Optional notes'), { target: { value: '  Defend Hoth  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Campaign' }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Echo Base',
      campaign_notes: 'Defend Hoth',
    });
  });
});
