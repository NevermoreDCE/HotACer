import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { withBaseMiddleware } from '../../../middleware/base.ts';
import { authenticate } from '../../../middleware/auth.ts';
import { validationError } from '../../../middleware/error-handler.ts';
import { query } from '../../../db/client.ts';
import { getPilotStatistics } from '../../../services/encounter-service.ts';

interface PilotEncounterHistoryRow {
  id: string;
  campaign_id: string;
  encounter_date: string;
  enemy_type: string | null;
  outcome: 'win' | 'loss' | 'draw';
}

async function handler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const authError = await authenticate(request, context);
  if (authError) return authError;

  if (request.method !== 'GET') {
    return { status: 405, jsonBody: { error: 'Method Not Allowed' } };
  }

  const pilotId = request.params['id'];
  if (!pilotId) {
    throw validationError('Pilot id is required');
  }

  const stats = await getPilotStatistics(pilotId);
  const history = await query<PilotEncounterHistoryRow>(
    `SELECT e.id, e.campaign_id, e.encounter_date, e.enemy_type, e.outcome
     FROM encounters e
     WHERE e.deleted_at IS NULL
       AND EXISTS (
         SELECT 1
         FROM jsonb_array_elements(e.pilot_performance) perf
         WHERE perf->>'pilot_id' = $1
       )
     ORDER BY e.encounter_date DESC
     LIMIT 25`,
    [pilotId]
  );

  return {
    status: 200,
    jsonBody: {
      ...stats,
      encounter_history: history.rows,
    },
  };
}

export default withBaseMiddleware(handler);