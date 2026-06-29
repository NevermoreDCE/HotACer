import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../middleware/base.ts';
import { authenticate, requireUserId } from '../../middleware/auth.ts';
import { validationError } from '../../middleware/error-handler.ts';
import { updateCampaignSchema } from '../../validation/schemas.ts';
import { deleteCampaign, getCampaignById, updateCampaign } from '../../services/campaign-service.ts';

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  const userId = requireUserId(context);
  const campaignId = request.params['id'];
  if (!campaignId) {
    throw validationError('Campaign id is required');
  }

  if (request.method === 'GET') {
    const includeDeleted = request.query.get('include_deleted') === 'true';
    const campaign = await getCampaignById(campaignId, userId, { includeDeleted });
    return { status: 200, jsonBody: campaign };
  }

  if (request.method === 'PUT') {
    const body = await request.json();
    const parsed = updateCampaignSchema.safeParse(body);
    if (!parsed.success) {
      throw validationError(parsed.error.issues.map((i) => i.message).join('; '));
    }
    const campaign = await updateCampaign(campaignId, parsed.data, userId);
    return { status: 200, jsonBody: campaign };
  }

  if (request.method === 'DELETE') {
    await deleteCampaign(campaignId, userId);
    return { status: 204 };
  }

  return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
}

export default withBaseMiddleware(handler);