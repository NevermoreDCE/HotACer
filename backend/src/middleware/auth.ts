import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import jwt from 'jsonwebtoken';

export interface AuthContext {
  userId: string;
  email: string;
}

declare module '@azure/functions' {
  interface InvocationContext {
    auth?: AuthContext;
  }
}

/**
 * Extracts and validates Azure AD B2C JWT from Authorization header.
 * Returns 401 if token is missing or invalid.
 */
export async function authenticate(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit | null> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return { status: 401, jsonBody: { error: 'Unauthorized', message: 'Missing Authorization header' } };
  }

  const token = authHeader.slice(7);
  const secret = process.env['JWT_SECRET'];
  if (!secret) {
    context.error('JWT_SECRET environment variable not configured');
    return { status: 500, jsonBody: { error: 'Internal Server Error', message: 'Auth not configured' } };
  }

  try {
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
    const userId = decoded['sub'] ?? decoded['oid'];
    const email = decoded['email'] ?? decoded['preferred_username'] ?? '';
    if (!userId || typeof userId !== 'string') {
      return { status: 401, jsonBody: { error: 'Unauthorized', message: 'Invalid token: missing sub' } };
    }
    context.auth = { userId, email };
    return null; // authenticated
  } catch {
    return { status: 401, jsonBody: { error: 'Unauthorized', message: 'Invalid or expired token' } };
  }
}

/**
 * Returns the authenticated user ID from context.
 * Throws if auth was not run first.
 */
export function requireUserId(context: InvocationContext): string {
  if (!context.auth?.userId) {
    throw new Error('requireUserId called before authenticate middleware');
  }
  return context.auth.userId;
}
