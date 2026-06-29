import { expect, test } from '@playwright/test';

test('Record encounter, view statistics', async ({ page }) => {
  const encounters: Array<{ id: string; campaign_id: string; encounter_date: string; enemy_type: string; outcome: 'win' }> = [];

  await page.route('**/api/campaigns/campaign-1/encounters**', async (route, request) => {
    if (request.method() === 'POST') {
      const body = (await request.postDataJSON()) as { encounter_date: string; enemy_type: string; outcome: 'win' };
      const created = {
        id: `enc-${encounters.length + 1}`,
        campaign_id: 'campaign-1',
        encounter_date: body.encounter_date,
        enemy_type: body.enemy_type,
        outcome: body.outcome,
      };
      encounters.push(created);
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(created) });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ encounters, total: encounters.length, limit: 50, offset: 0 }),
    });
  });

  await page.route('**/api/pilots/pilot-1/statistics', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        total_encounters: 1,
        wins: 1,
        losses: 0,
        draws: 0,
        total_kills: 2,
        total_damage: 6,
        survival_rate: 100,
      }),
    });
  });

  await page.goto('/campaigns/campaign-1/encounters');
  await page.getByLabel('Pilot ID').fill('pilot-1');
  await page.getByRole('button', { name: '+' }).first().click();
  await page.getByRole('button', { name: 'Add Pilot Performance' }).click();
  await page.getByLabel('Enemy Type').fill('TIE Patrol');
  await page.getByRole('button', { name: 'Record Encounter' }).click();

  await expect(page.getByText('TIE Patrol | Outcome: win')).toBeVisible();

  await page.goto('/pilots/pilot-1/statistics');
  await expect(page.getByText('Kill Count: 2')).toBeVisible();
});
