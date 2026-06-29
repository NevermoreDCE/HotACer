import { describe, expect, it } from 'vitest';
import { createInvocationContext } from '../setup.ts';
import { assertOwnership, rlsFilter } from '../../middleware/rls.ts';

describe('rls middleware helpers', () => {
  it('builds ownership filter clause', () => {
    const result = rlsFilter(createInvocationContext('pilot-owner'), 'created_by');
    expect(result.userId).toBe('pilot-owner');
    expect(result.clause(3)).toBe('created_by = $3');
  });

  it('throws forbidden when ownership mismatches', () => {
    expect(() => assertOwnership('owner-a', 'owner-b', 'campaign')).toThrowError('Access denied to campaign');
  });
});
