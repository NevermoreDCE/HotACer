# Deployment Guide

## Azure Prerequisites

1. Azure subscription with permissions for Functions, Storage, and Key Vault.
2. Resource group for the environment.
3. Cosmos DB for PostgreSQL cluster.
4. Azure AD B2C tenant for auth.

## Provision Infrastructure

1. Deploy Key Vault:

```powershell
az deployment group create `
  --resource-group <rg-name> `
  --template-file infra/key-vault.bicep `
  --parameters keyVaultName=<kv-name> principalObjectId=<func-mi-object-id>
```

2. Provision Function App and Storage (Bicep or existing platform template).
3. Create Cosmos DB for PostgreSQL and allow app networking.

## Configure Secrets

1. Store secrets in Key Vault:

```powershell
az keyvault secret set --vault-name <kv-name> --name JWT-SECRET --value "<jwt-secret>"
az keyvault secret set --vault-name <kv-name> --name COSMOS-POSTGRES-CONNECTION --value "<postgres-connection-string>"
```

2. Configure Function App settings:

- `AZURE_KEY_VAULT_URL=https://<kv-name>.vault.azure.net/`
- `JWT_SECRET=kv:JWT-SECRET`
- `DB_CONNECTION_STRING=kv:COSMOS-POSTGRES-CONNECTION`
- `JWT_AUDIENCE=<aad-b2c-audience>`
- `JWT_ISSUER=<aad-b2c-issuer>`

## Deploy Application

1. Install dependencies:

```powershell
cd backend
npm ci
```

2. Build + run tests:

```powershell
npx tsc --noEmit
npx vitest run
```

3. Deploy Functions package:

```powershell
func azure functionapp publish <function-app-name>
```

## Post-Deploy Verification

1. Run campaign create/list smoke tests against deployed URL.
2. Confirm auth with valid/invalid token returns 200/401 as expected.
3. Confirm timer-trigger cleanup job is present and enabled.
