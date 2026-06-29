import type { HttpResponseInit } from '@azure/functions';

interface AppError extends Error {
  code?: string;
  status?: number;
  currentVersion?: number;
}

/**
 * Central error → HTTP response mapper.
 * Maps known error codes to appropriate HTTP status codes.
 */
export function handleError(err: unknown): HttpResponseInit {
  const error = err as AppError;
  const code = error.code;


  if (code === 'RATE_LIMIT_EXCEEDED') {
    return { status: 429, jsonBody: { error: 'Too Many Requests', message: error.message } };
  }
  if (code === 'VERSION_CONFLICT') {
    return {
      status: 409,
      jsonBody: {
        error: 'Version conflict',
        message: error.message,
        current_version: error.currentVersion,
      },
    };
  }
  if (code === 'NOT_FOUND') {
    return { status: 404, jsonBody: { error: 'Not Found', message: error.message } };
  }
  if (code === 'FORBIDDEN') {
    return { status: 403, jsonBody: { error: 'Access denied', message: error.message } };
  }
  if (code === 'VALIDATION') {
    return { status: 400, jsonBody: { error: 'Bad Request', message: error.message } };
  }
  if (code === 'FK_VIOLATION') {
    return { status: 409, jsonBody: { error: 'Foreign key violation', message: error.message } };
  }
  if (code === 'FK_REFERENCE_MISSING') {
    return { status: 422, jsonBody: { error: 'Invalid relationship reference', message: error.message } };
  }

  if (typeof error.message === 'string' && /foreign key/i.test(error.message)) {
    return { status: 409, jsonBody: { error: 'Foreign key violation', message: error.message } };
  }

  console.error('Unhandled error', err);
  return { status: 500, jsonBody: { error: 'Internal Server Error', message: 'An unexpected error occurred' } };
}

export function validationError(message: string): AppError {
  return Object.assign(new Error(message), { code: 'VALIDATION', status: 400 });
}
