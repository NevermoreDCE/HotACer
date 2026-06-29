import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { AppQueryProvider, queryClient, useAppMutation, useAppQuery } from '../../hooks/useQuery';

function wrapper({ children }: { children: ReactNode }) {
  return <AppQueryProvider>{children}</AppQueryProvider>;
}

describe('useQuery core wrappers', () => {
  it('runs useAppQuery with provider', async () => {
    const { result } = renderHook(
      () =>
        useAppQuery({
          queryKey: ['core-query'],
          queryFn: async () => 'ok',
        }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.data).toBe('ok'));
  });

  it('runs useAppMutation with provider', async () => {
    const { result } = renderHook(
      () =>
        useAppMutation<number, number>({
          mutationFn: async (value) => value + 1,
        }),
      { wrapper }
    );

    await act(async () => {
      const value = await result.current.mutateAsync(2);
      expect(value).toBe(3);
    });
  });

  it('exposes query client defaults', () => {
    const defaults = queryClient.getDefaultOptions();
    expect(defaults.queries?.retry).toBe(1);
    expect(defaults.mutations?.retry).toBe(0);
  });
});
