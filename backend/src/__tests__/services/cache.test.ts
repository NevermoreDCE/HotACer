import { beforeEach, describe, expect, it } from 'vitest';
import { clearCache, getCached, setCached } from '../../services/cache.ts';

describe('cache service', () => {
  beforeEach(() => {
    clearCache();
  });

  it('stores and retrieves cached entries', () => {
    setCached('campaigns:test-user', { total: 1 }, 1000);
    expect(getCached<{ total: number }>('campaigns:test-user')).toEqual({ total: 1 });
  });

  it('clears keys by prefix', () => {
    setCached('campaigns:1', { id: 1 }, 1000);
    setCached('pilots:1', { id: 2 }, 1000);

    clearCache('campaigns');

    expect(getCached('campaigns:1')).toBeNull();
    expect(getCached('pilots:1')).toEqual({ id: 2 });
  });
});
