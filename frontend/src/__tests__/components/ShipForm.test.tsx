import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { ShipForm } from '../../components/ShipForm';

describe('ShipForm', () => {
  it('renders chassis and baseline stats controls', () => {
    render(React.createElement(ShipForm, { onSubmit: () => undefined }));

    expect(screen.getByText('Chassis')).toBeInTheDocument();
    expect(screen.getByText('Shields')).toBeInTheDocument();
    expect(screen.getByText('Hull')).toBeInTheDocument();
    expect(screen.getByText('Agility')).toBeInTheDocument();
  });

  it('submits ship payload', async () => {
    const onSubmit = vi.fn();
    render(React.createElement(ShipForm, { onSubmit }));

    fireEvent.change(screen.getByLabelText('Shields'), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText('Hull'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Agility'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Ship' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        shields_max: 5,
        hull_points_max: 4,
        agility: 2,
      })
    );
  });
});
