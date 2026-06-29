import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import jwt from 'jsonwebtoken';
import { resolveSecret } from '../services/key-vault.ts';

export interface AuthContext {
  userId: string;
  email: string;
}

function extractBearerToken(request: HttpRequest): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7).trim();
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
  const token = extractBearerToken(request);
  if (!token) {
    return { status: 401, jsonBody: { error: 'Unauthorized', message: 'Missing Authorization header' } };
  }
  const secret = await resolveSecret('JWT_SECRET');
  if (!secret) {
    context.error('JWT secret is not configured (env or Key Vault)');
    return { status: 500, jsonBody: { error: 'Internal Server Error', message: 'Auth not configured' } };
  }

  try {
    const decoded = jwt.verify(token, secret, {
      audience: process.env['JWT_AUDIENCE'],
      issuer: process.env['JWT_ISSUER'],
    }) as jwt.JwtPayload;
    const userId = decoded['sub'] ?? decoded['oid'];
    const emails = decoded['emails'];
    const email =
      decoded['email'] ??
      decoded['preferred_username'] ??
      (Array.isArray(emails) && typeof emails[0] === 'string' ? emails[0] : '');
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
