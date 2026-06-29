import { performance } from 'node:perf_hooks';
import { query } from './db/client.ts';

async function measure(label: string, sql: string, params: unknown[] = []) {
  const start = performance.now();
  await query(sql, params);
  const durationMs = performance.now() - start;

  return {
    name: label,
    durationMs: Math.round(durationMs * 100) / 100,
    withinTarget:
      (label.includes('Campaign Detail') && durationMs < 100) ||
      (!label.includes('Campaign Detail') && durationMs < 200),
  };
}

export async function runPerformanceBaseline() {
  const samples = await Promise.all([
    measure('Campaign List (limit=100)', 'SELECT id FROM campaigns WHERE deleted_at IS NULL LIMIT 100'),
    measure('Campaign Detail', 'SELECT id, name, status FROM campaigns WHERE deleted_at IS NULL LIMIT 1'),
    measure('Encounter List (limit=100)', 'SELECT id FROM encounters WHERE deleted_at IS NULL LIMIT 100'),
  ]);

  const failed = samples.filter((sample) => !sample.withinTarget);
  return {
    samples,
    pass: failed.length === 0,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runPerformanceBaseline()
    .then((result) => {
      // Keep plain output for easy CI parsing.
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.pass ? 0 : 1);
    })
    .catch((error: unknown) => {
      console.error(error);
      process.exit(1);
    });
}
