import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../middleware/base.ts';
import { authenticate } from '../../../middleware/auth.ts';
import { validationError } from '../../../middleware/error-handler.ts';
import { purchaseSkillSchema } from '../../../validation/schemas.ts';
import { purchaseSkill } from '../../../services/pilot-service.ts';

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  if (request.method !== 'PUT') {
    return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
  }

  const pilotId = request.params['id'];
  const campaignId = request.query.get('campaignId');

  if (!pilotId) {
    throw validationError('Pilot id is required');
  }
  if (!campaignId) {
    throw validationError('campaignId query parameter is required');
  }

  const body = await request.json();
  const parsed = purchaseSkillSchema.safeParse(body);
  if (!parsed.success) {
    throw validationError(parsed.error.issues.map((i) => i.message).join('; '));
  }

  const pilot = await purchaseSkill(pilotId, campaignId, parsed.data.skill, parsed.data.version);
  return { status: 200, jsonBody: pilot };
}

export default withBaseMiddleware(handler);