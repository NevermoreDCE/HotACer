import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../../middleware/base.ts';
import { authenticate, requireUserId } from '../../../../middleware/auth.ts';
import { validationError } from '../../../../middleware/error-handler.ts';
import { updatePilotSchema } from '../../../../validation/schemas.ts';
import { getCampaign } from '../../../../services/campaign-service.ts';
import { deletePilot, updatePilot } from '../../../../services/pilot-service.ts';

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  const userId = requireUserId(context);
  const campaignId = request.params['id'];
  const pilotId = request.params['pilotId'];

  if (!campaignId) {
    throw validationError('Campaign id is required');
  }
  if (!pilotId) {
    throw validationError('Pilot id is required');
  }

  await getCampaign(campaignId, userId);

  if (request.method === 'PUT') {
    const body = await request.json();
    const parsed = updatePilotSchema.safeParse(body);
    if (!parsed.success) {
      throw validationError(parsed.error.issues.map((i) => i.message).join('; '));
    }
    const pilot = await updatePilot(pilotId, campaignId, parsed.data);
    return { status: 200, jsonBody: pilot };
  }

  if (request.method === 'DELETE') {
    await deletePilot(pilotId, campaignId);
    return { status: 204 };
  }

  return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
}

export default withBaseMiddleware(handler);