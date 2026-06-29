import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../../middleware/base.ts';
import { authenticate, requireUserId } from '../../../../middleware/auth.ts';
import { validationError } from '../../../../middleware/error-handler.ts';
import { getCampaign } from '../../../../services/campaign-service.ts';
import { getEncounter } from '../../../../services/encounter-service.ts';

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  if (request.method !== 'GET') {
    return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
  }

  const campaignId = request.params['id'];
  const encounterId = request.params['encounterId'];
  if (!campaignId) {
    throw validationError('Campaign id is required');
  }
  if (!encounterId) {
    throw validationError('Encounter id is required');
  }

  const userId = requireUserId(context);
  await getCampaign(campaignId, userId);
  const encounter = await getEncounter(encounterId, campaignId);
  return { status: 200, jsonBody: encounter };
}

export default withBaseMiddleware(handler);