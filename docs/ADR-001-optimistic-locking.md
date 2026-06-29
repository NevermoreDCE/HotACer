# ADR-001: Optimistic Locking and Soft Deletes

## Status

Accepted

## Context

HotAC campaigns are edited by multiple clients and need conflict safety without long-lived database locks. The app also requires data recovery for accidental deletion and historical data retention for audit/game history.

## Decision

1. Use optimistic locking with a `version` column on mutable entities.
2. Require client-provided `version` on update requests.
3. Return `409 Conflict` when the provided version is stale, with the current version in response metadata.
4. Use soft deletes via `deleted_at` timestamps for all gameplay entities.
5. Run a scheduled cleanup job that hard-deletes records older than 90 days.

## Consequences

Positive:

1. Prevents lost updates without pessimistic locks.
2. Enables safe retries after conflicts.
3. Supports recovery workflows and retention policies.

Trade-offs:

1. Clients must carry and send versions for updates.
2. Query paths must consistently filter `deleted_at IS NULL` by default.
3. Requires periodic cleanup process maintenance.
