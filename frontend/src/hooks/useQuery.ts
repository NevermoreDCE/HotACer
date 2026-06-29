import { QueryClient, QueryClientProvider, useMutation, useQuery } from '@tanstack/react-query';
import type { DefaultError, MutationKey, QueryKey, UseMutationOptions, UseQueryOptions } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import React from 'react';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export function AppQueryProvider({ children }: { children: ReactNode }): React.ReactElement {
  return React.createElement(QueryClientProvider, { client: queryClient }, children);
}

export function useAppQuery<TQueryFnData, TData = TQueryFnData>(
  options: UseQueryOptions<TQueryFnData, DefaultError, TData, QueryKey>
) {
  return useQuery(options);
}

export function useAppMutation<TData, TVariables>(
  options: UseMutationOptions<TData, DefaultError, TVariables, unknown> & { mutationKey?: MutationKey }
) {
  return useMutation(options);
}