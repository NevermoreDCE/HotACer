import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetSecret } = vi.hoisted(() => ({
  mockGetSecret: vi.fn(),
}));

vi.mock('@azure/keyvault-secrets', () => ({
  SecretClient: class {
    async getSecret(name: string) {
      return mockGetSecret(name);
    }
  },
}));

vi.mock('@azure/identity', () => ({
  DefaultAzureCredential: class {},
}));

import { resolveSecret } from '../../services/key-vault.ts';

describe('key-vault service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env['JWT_SECRET'];
    delete process.env['AZURE_KEY_VAULT_URL'];
  });

  it('returns direct env value when not key-vault reference', async () => {
    process.env['JWT_SECRET'] = 'plain-secret';

    const value = await resolveSecret('JWT_SECRET');
    expect(value).toBe('plain-secret');
  });

  it('returns null when key-vault is not configured', async () => {
    process.env['JWT_SECRET'] = 'kv:JWT-SECRET';

    const value = await resolveSecret('JWT_SECRET');
    expect(value).toBeNull();
  });

  it('resolves and caches value from key-vault', async () => {
    process.env['AZURE_KEY_VAULT_URL'] = 'https://example.vault.azure.net';
    process.env['JWT_SECRET'] = 'kv:JWT-SECRET';
    mockGetSecret.mockResolvedValue({ value: 'resolved-secret' });

    const first = await resolveSecret('JWT_SECRET');
    const second = await resolveSecret('JWT_SECRET');

    expect(first).toBe('resolved-secret');
    expect(second).toBe('resolved-secret');
    expect(mockGetSecret).toHaveBeenCalledTimes(1);
  });
});
