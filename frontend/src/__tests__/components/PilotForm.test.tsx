import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { PilotForm } from '../../components/PilotForm';

describe('PilotForm', () => {
  it('renders pilot input fields', () => {
    render(React.createElement(PilotForm, { onSubmit: () => undefined }));

    expect(screen.getByText('Player Name')).toBeInTheDocument();
    expect(screen.getByText('Pilot Name')).toBeInTheDocument();
    expect(screen.getByText('Faction')).toBeInTheDocument();
  });

  it('shows validation error for missing player name', async () => {
    render(React.createElement(PilotForm, { onSubmit: () => undefined }));

    fireEvent.click(screen.getByRole('button', { name: 'Add Pilot' }));

    expect(await screen.findByText('Player name is required.')).toBeInTheDocument();
  });

  it('submits pilot values', async () => {
    const onSubmit = vi.fn();
    render(React.createElement(PilotForm, { onSubmit }));

    fireEvent.change(screen.getByLabelText('Player Name'), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByLabelText('Pilot Name'), { target: { value: 'Red Leader' } });
    fireEvent.change(screen.getByLabelText('Faction'), { target: { value: 'Rebel' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add Pilot' }));

    expect(onSubmit).toHaveBeenCalledWith({
      player_name: 'Alice',
      pilot_name: 'Red Leader',
      faction: 'Rebel',
    });
  });
});
