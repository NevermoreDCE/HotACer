import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CampaignForm } from '../../components/CampaignForm';
import { PilotForm } from '../../components/PilotForm';
import { ShipForm } from '../../components/ShipForm';
import { axe } from 'jest-axe';

describe('accessibility baseline', () => {
  it('CampaignForm has no critical a11y violations', async () => {
    const { container } = render(<CampaignForm onSubmit={async () => {}} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('PilotForm has no critical a11y violations', async () => {
    const { container } = render(<PilotForm onSubmit={async () => {}} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('ShipForm has no critical a11y violations', async () => {
    const { container } = render(
      <ShipForm
        onSubmit={async () => {}}
        pilotSkill={2}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
