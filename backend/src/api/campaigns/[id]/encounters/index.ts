import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../../middleware/base.ts';
import { authenticate, requireUserId } from '../../../../middleware/auth.ts';
import { validationError } from '../../../../middleware/error-handler.ts';
import { createEncounterSchema } from '../../../../validation/schemas.ts';
import { getCampaign } from '../../../../services/campaign-service.ts';
import { listEncounters, recordEncounter } from '../../../../services/encounter-service.ts';
import type { EncounterOutcome } from '../../../../types/index.ts';

function parseNumber(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  const campaignId = request.params['id'];
  if (!campaignId) {
    throw validationError('Campaign id is required');
  }

  const userId = requireUserId(context);
  await getCampaign(campaignId, userId);

  if (request.method === 'POST') {
    const body = await request.json();
    const parsed = createEncounterSchema.safeParse(body);
    if (!parsed.success) {
      throw validationError(parsed.error.issues.map((i) => i.message).join('; '));
    }
    const encounter = await recordEncounter(campaignId, parsed.data);
    return { status: 201, jsonBody: encounter };
  }

  if (request.method === 'GET') {
    const startDate = request.query.get('start_date');
    const endDate = request.query.get('end_date');
    const enemyType = request.query.get('enemy_type');
    const outcome = request.query.get('outcome') as EncounterOutcome | null;
    const limit = parseNumber(request.query.get('limit'), 50);
    const offset = parseNumber(request.query.get('offset'), 0);

    const options = {
      ...(startDate ? { startDate } : {}),
      ...(endDate ? { endDate } : {}),
      ...(enemyType ? { enemyType } : {}),
      ...(outcome ? { outcome } : {}),
      limit,
      offset,
    };
    const result = await listEncounters(campaignId, options);

    return {
      status: 200,
      jsonBody: {
        encounters: result.items,
        total: result.total,
        limit: result.limit,
        offset: result.offset,
      },
    };
  }

  return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
}

export default withBaseMiddleware(handler);