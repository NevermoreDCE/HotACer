import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { DamageTracker } from '../../components/DamageTracker';

describe('DamageTracker', () => {
  it('renders current shield and hull state', () => {
    render(
      React.createElement(DamageTracker, {
        shieldsCurrent: 4,
        shieldsMax: 6,
        hullCurrent: 3,
        hullMax: 4,
        systemDamage: [],
        onSave: () => undefined,
      })
    );

    expect(screen.getByText('Shields: 4/6')).toBeInTheDocument();
    expect(screen.getByText('Hull: 3/4')).toBeInTheDocument();
  });

  it('calls onSave with updated values', async () => {
    const onSave = vi.fn();
    render(
      React.createElement(DamageTracker, {
        shieldsCurrent: 2,
        shieldsMax: 4,
        hullCurrent: 2,
        hullMax: 4,
        systemDamage: ['engines'],
        onSave,
      })
    );

    fireEvent.click(screen.getAllByRole('button', { name: '+' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Save Damage State' }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        shields_current: 3,
        hull_points_current: 2,
      })
    );
  });
});
