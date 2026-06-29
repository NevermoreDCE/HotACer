import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { handleError } from './error-handler.ts';

export type ApiHandler = (
  request: HttpRequest,
  context: InvocationContext
) => Promise<HttpResponseInit>;

const defaultCorsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': process.env['CORS_ALLOW_ORIGIN'] ?? '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type',
};

export function applyCors(response: HttpResponseInit): HttpResponseInit {
  return {
    ...response,
    headers: {
      ...defaultCorsHeaders,
      ...(response.headers ?? {}),
    },
  };
}

export function withBaseMiddleware(handler: ApiHandler): ApiHandler {
  return async (request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> => {
    const startedAt = Date.now();
    const method = request.method;
    const path = request.url;

    if (method === 'OPTIONS') {
      return applyCors({ status: 204 });
    }

    try {
      const response = await handler(request, context);
      context.log('Request completed', {
        method,
        path,
        status: response.status ?? 200,
        durationMs: Date.now() - startedAt,
      });
      return applyCors(response);
    } catch (err) {
      context.error('Request failed', {
        method,
        path,
        durationMs: Date.now() - startedAt,
        error: err,
      });
      return applyCors(handleError(err));
    }
  };
}