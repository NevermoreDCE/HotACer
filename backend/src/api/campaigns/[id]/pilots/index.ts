import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../../middleware/base.ts';
import { authenticate, requireUserId } from '../../../../middleware/auth.ts';
import { validationError } from '../../../../middleware/error-handler.ts';
import { createPilotSchema } from '../../../../validation/schemas.ts';
import { getCampaign } from '../../../../services/campaign-service.ts';
import { addPilot, listPilots } from '../../../../services/pilot-service.ts';
import type { PilotStatus } from '../../../../types/index.ts';

function parseNumber(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  const userId = requireUserId(context);
  const campaignId = request.params['id'];
  if (!campaignId) {
    throw validationError('Campaign id is required');
  }

  await getCampaign(campaignId, userId);

  if (request.method === 'POST') {
    const body = await request.json();
    const parsed = createPilotSchema.safeParse(body);
    if (!parsed.success) {
      throw validationError(parsed.error.issues.map((i) => i.message).join('; '));
    }
    const pilot = await addPilot(campaignId, parsed.data, userId);
    return { status: 201, jsonBody: pilot };
  }

  if (request.method === 'GET') {
    const status = request.query.get('status') as PilotStatus | null;
    const limit = parseNumber(request.query.get('limit'), 50);
    const offset = parseNumber(request.query.get('offset'), 0);
    const options = status ? { status, limit, offset } : { limit, offset };
    const result = await listPilots(campaignId, options);
    return {
      status: 200,
      jsonBody: {
        pilots: result.items,
        total: result.total,
        limit: result.limit,
        offset: result.offset,
      },
    };
  }

  return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
}

export default withBaseMiddleware(handler);