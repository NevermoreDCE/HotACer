import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';

export async function withResponseTiming(
  request: HttpRequest,
  context: InvocationContext,
  handler: () => Promise<HttpResponseInit>
): Promise<HttpResponseInit> {
  const startedAt = Date.now();

  try {
    const response = await handler();
    const durationMs = Date.now() - startedAt;

    context.log('Request metrics', {
      method: request.method,
      url: request.url,
      status: response.status ?? 200,
      durationMs,
    });

    return response;
  } catch (error) {
    const durationMs = Date.now() - startedAt;
    context.error('Request failed', {
      method: request.method,
      url: request.url,
      durationMs,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}
