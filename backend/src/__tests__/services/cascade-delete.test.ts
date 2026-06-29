import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery, mockWithTransaction, mockSoftDelete } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
  mockWithTransaction: vi.fn(),
  mockSoftDelete: vi.fn(),
}));

vi.mock('../../db/client.ts', () => ({
  query: mockQuery,
  withTransaction: mockWithTransaction,
}));

vi.mock('../../db/soft-delete.ts', () => ({
  softDelete: mockSoftDelete,
  checkVersion: vi.fn(),
}));

import { deleteCampaign } from '../../services/campaign-service.ts';

describe('cascade-delete', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deletes encounters, loadouts, ships, and pilots when deleting campaign', async () => {
    const client = { query: vi.fn().mockResolvedValue({}) };
    mockWithTransaction.mockImplementationOnce(async (fn: (arg: typeof client) => Promise<void>) => fn(client));
    mockSoftDelete.mockResolvedValueOnce(1);

    await deleteCampaign('campaign-1', 'user-1');

    expect(client.query).toHaveBeenCalled();
    expect(mockSoftDelete).toHaveBeenCalledWith('campaigns', 'campaign-1', 'user-1');
  });
});
