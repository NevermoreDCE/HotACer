import { expect, test } from '@playwright/test';

test('Create ship, configure loadout, update damage', async ({ page }) => {
  const ships: Array<{
    id: string;
    pilot_id: string;
    chassis: string;
    shields_current: number;
    shields_max: number;
    hull_points_current: number;
    hull_points_max: number;
    agility: number;
    system_damage: string[];
    status: 'active';
    version: number;
  }> = [];

  await page.route('**/api/pilots/pilot-1/ships**', async (route, request) => {
    if (request.method() === 'POST') {
      const body = (await request.postDataJSON()) as {
        chassis: string;
        shields_max: number;
        hull_points_max: number;
        agility: number;
      };
      const created = {
        id: `ship-${ships.length + 1}`,
        pilot_id: 'pilot-1',
        chassis: body.chassis,
        shields_current: body.shields_max,
        shields_max: body.shields_max,
        hull_points_current: body.hull_points_max,
        hull_points_max: body.hull_points_max,
        agility: body.agility,
        system_damage: [],
        status: 'active' as const,
        version: 1,
      };
      ships.push(created);
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(created) });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ships, total: ships.length, limit: 200, offset: 0 }),
    });
  });

  await page.route('**/api/pilots/pilot-1/ships/ship-1', async (route, request) => {
    if (request.method() === 'PUT') {
      const body = (await request.postDataJSON()) as {
        shields_current: number;
        hull_points_current: number;
        system_damage: string[];
        version: number;
      };
      const ship = ships[0];
      if (ship) {
        ship.shields_current = body.shields_current;
        ship.hull_points_current = body.hull_points_current;
        ship.system_damage = body.system_damage;
        ship.version = ship.version + 1;
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ship) });
      return;
    }
    await route.fallback();
  });

  await page.route('**/api/ships/ship-1/loadouts', async (route) => {
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: 'loadout-1' }) });
  });

  await page.goto('/pilots/pilot-1/ships/ship-1?campaignId=campaign-1');

  await page.getByRole('button', { name: 'Create Ship' }).click();
  await expect(page.getByText('Open ship details')).toBeVisible();

  await page.getByRole('button', { name: '+' }).first().click();
  await page.getByRole('button', { name: 'Save Damage State' }).click();

  await page.getByRole('button', { name: 'Add' }).first().click();
  await page.getByRole('button', { name: 'Save Loadout' }).click();
});
