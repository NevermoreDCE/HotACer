import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockPoolCtor, mockPoolEnd, mockPoolOn } = vi.hoisted(() => ({
  mockPoolCtor: vi.fn(),
  mockPoolEnd: vi.fn(),
  mockPoolOn: vi.fn(),
}));

vi.mock('pg', () => {
  class Pool {
    constructor(options: unknown) {
      mockPoolCtor(options);
    }

    on(event: string, handler: (error: Error) => void) {
      mockPoolOn(event, handler);
    }

    async end() {
      await mockPoolEnd();
    }
  }

  return {
    default: { Pool },
  };
});

import { closePool, getPool } from '../../db/connection.ts';

describe('db connection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env['DATABASE_URL'] = 'postgres://user:pass@localhost:5432/hotac';
    process.env['DB_POOL_MAX'] = '11';
    process.env['DB_POOL_IDLE_MS'] = '25000';
    process.env['DB_POOL_CONNECTION_TIMEOUT_MS'] = '1234';
    process.env['NODE_ENV'] = 'test';
    process.env['DB_SSL'] = 'false';
  });

  afterEach(async () => {
    await closePool();
  });

  it('creates pool with configured values and caches singleton', () => {
    const first = getPool();
    const second = getPool();

    expect(first).toBe(second);
    expect(mockPoolCtor).toHaveBeenCalledTimes(1);
    expect(mockPoolCtor).toHaveBeenCalledWith(
      expect.objectContaining({
        connectionString: 'postgres://user:pass@localhost:5432/hotac',
        max: 11,
        idleTimeoutMillis: 25000,
        connectionTimeoutMillis: 1234,
        ssl: false,
      })
    );
  });

  it('throws when DATABASE_URL is missing', () => {
    delete process.env['DATABASE_URL'];
    expect(() => getPool()).toThrowError('DATABASE_URL environment variable is required');
  });

  it('closes pool when requested', async () => {
    getPool();
    await closePool();

    expect(mockPoolEnd).toHaveBeenCalled();
  });
});
