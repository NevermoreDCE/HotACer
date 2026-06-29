import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
}));

vi.mock('../db/client.ts', () => ({
  query: mockQuery,
}));

import { runPerformanceBaseline } from '../perf-baseline.ts';

describe('performance baseline', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns pass result when sampled queries are below thresholds', async () => {
    mockQuery.mockResolvedValue({ rows: [], rowCount: 0 });

    const result = await runPerformanceBaseline();

    expect(result.samples).toHaveLength(3);
    expect(result.pass).toBe(true);
  });
});
