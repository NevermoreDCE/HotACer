import { describe, expect, it } from 'vitest';
import { handleError } from '../../middleware/error-handler.ts';

describe('optimistic locking conflict behavior', () => {
  it('returns 409 and current version when version conflicts occur', () => {
    const response = handleError(
      Object.assign(new Error('Version mismatch'), {
        code: 'VERSION_CONFLICT',
        currentVersion: 4,
      })
    );

    expect(response.status).toBe(409);
    expect((response.jsonBody as { current_version?: number }).current_version).toBe(4);
  });
});
