# Local Development Guide

## Prerequisites

1. Node.js 20+
2. npm 10+
3. Azure Functions Core Tools v4
4. Docker (optional for local DB)

## Install Dependencies

```powershell
cd backend
npm ci

cd ..\frontend
npm ci
```

## Environment Setup

Backend environment variables:

- `DB_CONNECTION_STRING`
- `JWT_SECRET` or Key Vault references (`AZURE_KEY_VAULT_URL`, `JWT_SECRET=kv:JWT-SECRET`)
- `JWT_AUDIENCE`
- `JWT_ISSUER`

Frontend environment variables:

- `NEXT_PUBLIC_API_BASE_URL=http://localhost:7071`

Use [frontend/.env.local.example](../frontend/.env.local.example) as a template.

## Run Locally

1. Start backend functions:

```powershell
cd backend
func start
```

2. Start frontend app:

```powershell
cd frontend
npx next dev
```

## Test Commands

Backend:

```powershell
cd backend
npx tsc --noEmit
npx vitest run
```

Frontend:

```powershell
cd frontend
npx vitest run
npx playwright test
```

## Coverage

```powershell
cd backend
npx vitest run --coverage

cd ..\frontend
npx vitest run --coverage
```
