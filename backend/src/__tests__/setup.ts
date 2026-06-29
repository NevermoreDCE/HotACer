import type { InvocationContext } from '@azure/functions';
import jwt from 'jsonwebtoken';
import { query } from '../db/client.ts';

const defaultJwtSecret = 'hotac-test-secret';

export function ensureTestEnvironment(): void {
  process.env['NODE_ENV'] = process.env['NODE_ENV'] ?? 'test';
  process.env['JWT_SECRET'] = process.env['JWT_SECRET'] ?? defaultJwtSecret;
  process.env['DATABASE_URL'] =
    process.env['DATABASE_URL'] ?? 'postgres://postgres:postgres@localhost:5432/hotac_test';
}

export function createTestToken(overrides?: Partial<{ sub: string; email: string; oid: string }>): string {
  ensureTestEnvironment();
  const payload = {
    sub: overrides?.sub ?? 'test-user-1',
    oid: overrides?.oid,
    email: overrides?.email ?? 'test@example.com',
  };
  return jwt.sign(payload, process.env['JWT_SECRET'] as string, { expiresIn: '1h' });
}

export function createAuthHeader(userId = 'test-user-1'): Record<string, string> {
  return {
    Authorization: `Bearer ${createTestToken({ sub: userId })}`,
  };
}

export function createInvocationContext(userId = 'test-user-1'): InvocationContext {
  return {
    invocationId: 'test-invocation',
    functionName: 'test-function',
    traceContext: {
      traceParent: '',
      traceState: '',
      attributes: {},
    },
    retryContext: undefined,
    options: {},
    log: () => {
      // noop for tests
    },
    error: () => {
      // noop for tests
    },
    warn: () => {
      // noop for tests
    },
    info: () => {
      // noop for tests
    },
    debug: () => {
      // noop for tests
    },
    auth: {
      userId,
      email: `${userId}@example.com`,
    },
  } as unknown as InvocationContext;
}

export async function resetTestDatabase(): Promise<void> {
  ensureTestEnvironment();
  await query(
    `TRUNCATE TABLE encounters, loadouts, ships, pilots, campaigns RESTART IDENTITY CASCADE`
  );
}

ensureTestEnvironment();