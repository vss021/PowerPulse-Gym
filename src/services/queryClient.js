import { QueryClient } from '@tanstack/react-query';

const RETRYABLE = new Set(['NETWORK_ERROR', 'UPSTREAM_ERROR', 'UPSTREAM_TIMEOUT']);

export function createQueryClient(overrides = {}) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Exercise data hardly changes, and each request may be billable.
        staleTime: 10 * 60_000,
        gcTime: 30 * 60_000,
        refetchOnWindowFocus: false,
        // Repeating a bad request or an exhausted quota cannot succeed.
        retry: (failures, error) => failures < 1 && RETRYABLE.has(error.code),
        ...overrides,
      },
    },
  });
}
