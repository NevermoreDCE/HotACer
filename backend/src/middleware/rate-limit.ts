import type { HttpRequest } from '@azure/functions';

type RateLimitEntry = {
  count: number;
  windowStartMs: number;
};

const rateLimitStore = new Map<string, RateLimitEntry>();

export function enforceRateLimit(request: HttpRequest): void {
  const limit = Number(process.env['RATE_LIMIT_MAX_REQUESTS'] ?? '120');
  const windowMs = Number(process.env['RATE_LIMIT_WINDOW_MS'] ?? '60000');
  const key = request.headers.get('x-forwarded-for') ?? request.headers.get('x-client-ip') ?? 'anonymous';

  const now = Date.now();
  const existing = rateLimitStore.get(key);

  if (!existing || now - existing.windowStartMs > windowMs) {
    rateLimitStore.set(key, { count: 1, windowStartMs: now });
    return;
  }

  if (existing.count >= limit) {
    const error = new Error('Rate limit exceeded');
    (error as Error & { code?: string }).code = 'RATE_LIMIT_EXCEEDED';
    throw error;
  }

  existing.count += 1;
  rateLimitStore.set(key, existing);
}
