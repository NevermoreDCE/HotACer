import { describe, expect, it } from 'vitest';
import { handleError, validationError } from '../../middleware/error-handler.ts';

describe('error-handler middleware', () => {
  it('maps validation errors to 400', () => {
    const response = handleError(validationError('Bad input'));
    expect(response.status).toBe(400);
  });

  it('maps FK errors to 422', () => {
    const response = handleError(Object.assign(new Error('Missing reference'), { code: 'FK_REFERENCE_MISSING' }));
    expect(response.status).toBe(422);
  });

  it('maps rate limit errors to 429', () => {
    const response = handleError(Object.assign(new Error('Rate limit exceeded'), { code: 'RATE_LIMIT_EXCEEDED' }));
    expect(response.status).toBe(429);
  });
});
