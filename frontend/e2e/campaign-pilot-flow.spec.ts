import { expect, test } from '@playwright/test';

test('Create campaign, add pilot, list pilots', async ({ page }) => {
  const campaigns: Array<{ id: string; name: string; status: string; version: number }> = [];
  const pilots: Array<{ id: string; callsign_number: number; player_name: string; pilot_name: string; status: string }> = [];

  await page.route('**/api/campaigns**', async (route, request) => {
    if (request.method() === 'POST') {
      const payload = (await request.postDataJSON()) as { name: string };
      const created = { id: 'campaign-1', name: payload.name, status: 'active', version: 1 };
      campaigns.push(created);
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(created) });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ campaigns, total: campaigns.length, limit: 20, offset: 0 }),
    });
  });

  await page.route('**/api/campaigns/campaign-1/pilots**', async (route, request) => {
    if (request.method() === 'POST') {
      const payload = (await request.postDataJSON()) as { player_name: string; pilot_name?: string };
      const created = {
        id: 'pilot-1',
        callsign_number: 1,
        player_name: payload.player_name,
        pilot_name: payload.pilot_name ?? payload.player_name,
        status: 'active',
      };
      pilots.push(created);
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(created) });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ pilots, total: pilots.length, limit: 50, offset: 0 }),
    });
  });

  await page.goto('/campaigns');
  await page.getByLabel('Campaign Name').fill('Echo Base');
  await page.getByRole('button', { name: 'Create Campaign' }).click();

  await expect(page.getByText('Echo Base')).toBeVisible();
  await page.getByRole('link', { name: 'View Details' }).click();

  await page.getByLabel('Player Name').fill('Alice Johnson');
  await page.getByLabel('Pilot Name').fill('Red Leader');
  await page.getByRole('button', { name: 'Add Pilot' }).click();

  await expect(page.getByText('#1 Red Leader')).toBeVisible();
});
