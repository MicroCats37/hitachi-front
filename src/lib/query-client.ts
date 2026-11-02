import { QueryClient } from '@tanstack/react-query'

import { env } from '@/config/environment'

export const pollIntervalMs = env.pollIntervalMs

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: 1,
        retryDelay: (attempt) => Math.min(1_000 * 2 ** attempt, 10_000),
      },
      mutations: { retry: 0 },
    },
  })
}
