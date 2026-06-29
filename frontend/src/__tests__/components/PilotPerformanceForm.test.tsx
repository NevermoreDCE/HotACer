import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { PilotPerformanceForm } from '../../components/PilotPerformanceForm';

describe('PilotPerformanceForm', () => {
  it('renders numeric controls for pilot performance', () => {
    render(React.createElement(PilotPerformanceForm, { onSubmit: () => undefined }));

    expect(screen.getByText('Shots Fired: 0')).toBeInTheDocument();
    expect(screen.getByText('Hits: 0')).toBeInTheDocument();
    expect(screen.getByText('Damage Dealt: 0')).toBeInTheDocument();
    expect(screen.getByText('Kill Credit: 0')).toBeInTheDocument();
  });

  it('submits performance payload', async () => {
    const onSubmit = vi.fn();
    render(React.createElement(PilotPerformanceForm, { onSubmit }));

    fireEvent.change(screen.getByLabelText('Pilot ID'), { target: { value: 'pilot-1' } });
    fireEvent.click(screen.getAllByRole('button', { name: '+' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Add Pilot Performance' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        pilot_id: 'pilot-1',
        shots_fired: 1,
      })
    );
  });
});
