import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { LoadoutBuilder } from '../../components/LoadoutBuilder';

describe('LoadoutBuilder', () => {
  it('updates and shows real-time cost as items are added', () => {
    render(React.createElement(LoadoutBuilder, { onSubmit: () => undefined }));

    expect(screen.getByText('Total cost points: 0')).toBeInTheDocument();

    const addButtons = screen.getAllByRole('button', { name: 'Add' });
    fireEvent.click(addButtons[0]!);
    fireEvent.click(addButtons[1]!);

    expect(screen.getByText('Total cost points: 3')).toBeInTheDocument();
  });

  it('submits weapons, upgrades, and cost', async () => {
    const onSubmit = vi.fn();
    render(React.createElement(LoadoutBuilder, { onSubmit }));

    fireEvent.click(screen.getAllByRole('button', { name: 'Add' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Save Loadout' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        weapons: expect.any(Array),
        upgrades: expect.any(Array),
        cost_points: expect.any(Number),
      })
    );
  });
});
