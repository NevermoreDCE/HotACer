import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockQuery,
  mockWithTransaction,
  mockSoftDelete,
  mockCheckVersion,
} = vi.hoisted(() => ({
  mockQuery: vi.fn(),
  mockWithTransaction: vi.fn(),
  mockSoftDelete: vi.fn(),
  mockCheckVersion: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
  withTransaction: mockWithTransaction,
}));

vi.mock('../../db/soft-delete.ts', () => ({
  softDelete: mockSoftDelete,
  checkVersion: mockCheckVersion,
}));

import {
  createCampaign,
  deleteCampaign,
  listCampaigns,
  updateCampaign,
} from '../../services/campaign-service.ts';

describe('campaign-service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a campaign', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 'c1', name: 'Echo Base', version: 1 }] });

    const campaign = await createCampaign({ name: 'Echo Base' }, 'user-1');

    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(campaign.id).toBe('c1');
  });

  it('lists campaigns with filters and pagination', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [{ id: 'c1', name: 'Alpha', status: 'active' }], rowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ count: '1' }] });

    const result = await listCampaigns('user-1', { status: 'active', limit: 10, offset: 0 });

    expect(result.total).toBe(1);
    expect(result.items).toHaveLength(1);
    expect(result.limit).toBe(10);
  });

  it('updates a campaign using optimistic locking', async () => {
    mockCheckVersion.mockResolvedValueOnce(undefined);
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 'c1', status: 'paused', version: 2 }] });

    const result = await updateCampaign(
      'c1',
      { status: 'paused', version: 1 },
      'user-1'
    );

    expect(mockCheckVersion).toHaveBeenCalledWith('campaigns', 'c1', 1);
    expect(result.status).toBe('paused');
  });

  it('soft deletes campaign with transactional cascade', async () => {
    const client = { query: vi.fn().mockResolvedValue({}) };
    mockWithTransaction.mockImplementationOnce(async (fn: (client: { query: ReturnType<typeof vi.fn> }) => Promise<void>) => fn(client));
    mockSoftDelete.mockResolvedValueOnce(1);

    await deleteCampaign('c1', 'user-1');

    expect(mockWithTransaction).toHaveBeenCalledTimes(1);
    expect(mockSoftDelete).toHaveBeenCalledWith('campaigns', 'c1', 'user-1');
  });
});
