import { expect, test } from '@playwright/test';

test('Delete campaign, verify cascade, attempt recovery', async ({ page }) => {
  let campaigns = [
    {
      id: 'campaign-1',
      name: 'Echo Base',
      status: 'active',
      version: 1,
      deleted_at: null as string | null,
    },
  ];

  await page.route('**/api/campaigns**', async (route, request) => {
    if (request.method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ campaigns: campaigns.filter((c) => !c.deleted_at), total: 1, limit: 20, offset: 0 }),
      });
      return;
    }
    await route.fallback();
  });

  await page.route('**/api/campaigns/campaign-1', async (route, request) => {
    if (request.method() === 'DELETE') {
      campaigns = campaigns.map((campaign) =>
        campaign.id === 'campaign-1' ? { ...campaign, deleted_at: '2026-06-28T00:00:00Z' } : campaign
      );
      await route.fulfill({ status: 204, body: '' });
      return;
    }

    if (request.method() === 'GET') {
      const url = new URL(request.url());
      const includeDeleted = url.searchParams.get('include_deleted') === 'true';
      const campaign = campaigns.find((entry) => entry.id === 'campaign-1');
      if (!campaign || (!includeDeleted && campaign.deleted_at)) {
        await route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'Not Found' }) });
        return;
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(campaign) });
      return;
    }

    await route.fallback();
  });

  await page.goto('/campaigns');
  await expect(page.getByText('Echo Base')).toBeVisible();

  await page.getByRole('button', { name: 'Delete' }).click();
  await page.reload();
  await expect(page.getByText('Echo Base')).toHaveCount(0);

  const response = await page.request.get('/api/campaigns/campaign-1?include_deleted=true');
  expect(response.status()).toBe(200);
});
