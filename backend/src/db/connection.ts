import pg from 'pg';

const { Pool } = pg;

let pool: pg.Pool | undefined;

function parseNumber(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function useSsl(): boolean | { rejectUnauthorized: boolean } {
  if (process.env['DB_SSL'] === 'false') {
    return false;
  }
  return process.env['NODE_ENV'] === 'production'
    ? { rejectUnauthorized: true }
    : false;
}

export function getPool(): pg.Pool {
  if (!pool) {
    const connectionString = process.env['DATABASE_URL'];
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is required');
    }

    pool = new Pool({
      connectionString,
      max: parseNumber(process.env['DB_POOL_MAX'], 10),
      idleTimeoutMillis: parseNumber(process.env['DB_POOL_IDLE_MS'], 30000),
      connectionTimeoutMillis: parseNumber(process.env['DB_POOL_CONNECTION_TIMEOUT_MS'], 2000),
      ssl: useSsl(),
    });

    pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
    });
  }

  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}