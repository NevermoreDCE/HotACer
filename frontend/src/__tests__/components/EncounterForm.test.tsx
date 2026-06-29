import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { EncounterForm } from '../../components/EncounterForm';

describe('EncounterForm', () => {
  it('renders encounter fields', () => {
    render(React.createElement(EncounterForm, { onSubmit: () => undefined }));

    expect(screen.getByText('Encounter Date')).toBeInTheDocument();
    expect(screen.getByText('Enemy Type')).toBeInTheDocument();
    expect(screen.getByText('Enemy Count')).toBeInTheDocument();
  });

  it('submits encounter values', async () => {
    const onSubmit = vi.fn();
    render(React.createElement(EncounterForm, { onSubmit }));

    fireEvent.change(screen.getByLabelText('Enemy Type'), { target: { value: 'Imperial Patrol' } });
    fireEvent.change(screen.getByLabelText('Enemy Count'), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Record Encounter' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        enemy_type: 'Imperial Patrol',
        enemy_count: 4,
      })
    );
  });
});
