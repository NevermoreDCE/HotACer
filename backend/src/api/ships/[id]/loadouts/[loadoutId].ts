import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../../middleware/base.ts';
import { authenticate } from '../../../../middleware/auth.ts';
import { validationError } from '../../../../middleware/error-handler.ts';
import { updateLoadoutSchema } from '../../../../validation/schemas.ts';
import { updateLoadout } from '../../../../services/loadout-service.ts';

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  if (request.method !== 'PUT') {
    return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
  }

  const shipId = request.params['id'];
  const loadoutId = request.params['loadoutId'];
  if (!shipId) {
    throw validationError('Ship id is required');
  }
  if (!loadoutId) {
    throw validationError('Loadout id is required');
  }

  const body = await request.json();
  const parsed = updateLoadoutSchema.safeParse(body);
  if (!parsed.success) {
    throw validationError(parsed.error.issues.map((i) => i.message).join('; '));
  }

  const loadout = await updateLoadout(loadoutId, shipId, parsed.data);
  return { status: 200, jsonBody: loadout };
}

export default withBaseMiddleware(handler);