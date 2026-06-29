import type { HttpRequest } from '@azure/functions';
import { describe, expect, it } from 'vitest';
import { enforceRateLimit } from '../../middleware/rate-limit.ts';
import { sanitizeObject, sanitizeText } from '../../validation/sanitizer.ts';

describe('security baseline', () => {
  it('sanitizes angle brackets and control characters', () => {
    const sanitized = sanitizeText('<script>\u0000alert(1)</script>');
    expect(sanitized).toBe('scriptalert(1)/script');
  });

  it('sanitizes string fields in objects', () => {
    const payload = sanitizeObject({ name: '<b>Ace</b>', note: 'line\u0000break', score: 10 });
    expect(payload.name).toBe('bAce/b');
    expect(payload.note).toBe('linebreak');
    expect(payload.score).toBe(10);
  });

  it('throws when rate limit is exceeded', () => {
    process.env['RATE_LIMIT_MAX_REQUESTS'] = '1';
    process.env['RATE_LIMIT_WINDOW_MS'] = '60000';

    const request = {
      headers: {
        get: (name: string) => (name.toLowerCase() === 'x-forwarded-for' ? '127.0.0.1' : null),
      },
    } as unknown as HttpRequest;

    enforceRateLimit(request);
    expect(() => enforceRateLimit(request)).toThrowError('Rate limit exceeded');
  });
});
