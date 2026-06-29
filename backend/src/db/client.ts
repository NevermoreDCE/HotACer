import pg from 'pg';
import { getPool } from './connection.ts';

export async function query<T extends pg.QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<pg.QueryResult<T>> {
  const client = await getPool().connect();
  const start = Date.now();
  try {
    const result = await client.query<T>(text, params);
    const duration = Date.now() - start;
    if (duration > 200) {
      console.warn({ query: text.slice(0, 80), duration, rows: result.rowCount }, 'Slow query detected');
    }
    return result;
  } finally {
    client.release();
  }
}

export async function withTransaction<T>(
  fn: (client: pg.PoolClient) => Promise<T>
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
