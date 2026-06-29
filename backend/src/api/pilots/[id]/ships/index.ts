import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../../middleware/base.ts';
import { authenticate } from '../../../../middleware/auth.ts';
import { validationError } from '../../../../middleware/error-handler.ts';
import { createShipSchema } from '../../../../validation/schemas.ts';
import { createShip, listShips } from '../../../../services/ship-service.ts';
import type { ShipStatus } from '../../../../types/index.ts';

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  const pilotId = request.params['id'];
  if (!pilotId) {
    throw validationError('Pilot id is required');
  }

  if (request.method === 'POST') {
    const body = await request.json();
    const parsed = createShipSchema.safeParse(body);
    if (!parsed.success) {
      throw validationError(parsed.error.issues.map((i) => i.message).join('; '));
    }
    const ship = await createShip(pilotId, parsed.data);
    return { status: 201, jsonBody: ship };
  }

  if (request.method === 'GET') {
    const status = request.query.get('status') as ShipStatus | null;
    const options = status ? { status } : {};
    const result = await listShips(pilotId, options);
    return {
      status: 200,
      jsonBody: {
        ships: result.items,
        total: result.total,
        limit: result.limit,
        offset: result.offset,
      },
    };
  }

  return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
}

export default withBaseMiddleware(handler);