import type { InvocationContext } from '@azure/functions';
import { requireUserId } from './auth.ts';

/**
 * Row-level security helper.
 * Appends `AND {column} = $N` to a query where column is the user-scoped FK.
 * All queries that touch user-owned data must pass through this.
 */
export function rlsFilter(
  context: InvocationContext,
  column = 'created_by'
): { userId: string; clause: (paramIndex: number) => string } {
  const userId = requireUserId(context);
  return {
    userId,
    clause: (paramIndex: number) => `${column} = $${paramIndex}`,
  };
}

/**
 * Validates that a campaign belongs to the requesting user.
 * Throws a 403-coded error if ownership check fails.
 */
export function assertOwnership(
  ownerId: string,
  userId: string,
  resource = 'resource'
): void {
  if (ownerId !== userId) {
    throw Object.assign(
      new Error(`Access denied to ${resource}`),
      { code: 'FORBIDDEN', status: 403 }
    );
  }
}
