import { SecretClient } from '@azure/keyvault-secrets';
import { DefaultAzureCredential } from '@azure/identity';

const secretCache = new Map<string, string>();

let cachedClient: SecretClient | null = null;

function getClient(): SecretClient | null {
  const vaultUrl = process.env['AZURE_KEY_VAULT_URL'];
  if (!vaultUrl) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = new SecretClient(vaultUrl, new DefaultAzureCredential());
  }

  return cachedClient;
}

export async function resolveSecret(secretName: string): Promise<string | null> {
  const envValue = process.env[secretName];
  if (envValue && !envValue.startsWith('kv:')) {
    return envValue;
  }

  if (secretCache.has(secretName)) {
    return secretCache.get(secretName) ?? null;
  }

  const explicitName = envValue?.startsWith('kv:') ? envValue.slice(3) : secretName;
  const client = getClient();
  if (!client) {
    return null;
  }

  const secret = await client.getSecret(explicitName);
  if (!secret.value) {
    return null;
  }

  secretCache.set(secretName, secret.value);
  return secret.value;
}
