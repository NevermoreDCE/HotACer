# Coverage Validation Report

## Command Matrix

Backend:

```powershell
cd backend
npx vitest run --coverage
```

Frontend:

```powershell
cd frontend
npx vitest run --coverage
```

## Results Snapshot

- Backend lines coverage: 75.80%
- Backend statements coverage: 71.44%
- Backend functions coverage: 75.00%
- Backend branches coverage: 53.45%
- Frontend lines coverage: 90.25%
- Frontend statements coverage: 88.55%
- Frontend functions coverage: 84.55%
- Frontend branches coverage: 80.55%

## Validation Outcome

1. Coverage execution and report generation are working in both projects.
2. Frontend now meets the 80% global baseline threshold.
3. Backend still does **not** meet the 80% global baseline threshold.
4. Overall implementation still does **not** meet the 95% success criterion from quickstart.

## Recommended Next Coverage Wave

1. Backend: extend test coverage for encounter-service edge paths and API ship endpoints.
2. Backend: add focused tests for auth/error middleware branches not yet covered.
3. Backend: add integration-style tests for services still under 70% (especially encounter-service).
