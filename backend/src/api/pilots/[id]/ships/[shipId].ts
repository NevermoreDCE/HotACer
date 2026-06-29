import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../../middleware/base.ts';
import { authenticate } from '../../../../middleware/auth.ts';
import { validationError } from '../../../../middleware/error-handler.ts';
import { updateShipSchema } from '../../../../validation/schemas.ts';
import { deleteShip, getShip, updateShip } from '../../../../services/ship-service.ts';

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  const pilotId = request.params['id'];
  const shipId = request.params['shipId'];
  if (!pilotId) {
    throw validationError('Pilot id is required');
  }
  if (!shipId) {
    throw validationError('Ship id is required');
  }

  if (request.method === 'GET') {
    const ship = await getShip(shipId, pilotId);
    return { status: 200, jsonBody: ship };
  }

  if (request.method === 'PUT') {
    const body = await request.json();
    const parsed = updateShipSchema.safeParse(body);
    if (!parsed.success) {
      throw validationError(parsed.error.issues.map((i) => i.message).join('; '));
    }
    const ship = await updateShip(shipId, pilotId, parsed.data);
    return { status: 200, jsonBody: ship };
  }

  if (request.method === 'DELETE') {
    await deleteShip(shipId, pilotId);
    return { status: 204 };
  }

  return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
}

export default withBaseMiddleware(handler);