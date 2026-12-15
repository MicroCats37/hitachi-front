import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { callApi, fetchOpenApiDocument } from '@/features/api/services'
import type { ApiCallRequest, ApiCallResult } from '@/features/api/services'
import type { NormalizedError } from '@/lib/error-handler'

/**
 * The live surface of the AGX. It is read once and kept: the document changes
 * when the backend is redeployed, not while the console is open.
 */
export function useOpenApiDocument() {
  return useQuery({
    queryKey: ['api', 'openapi'],
    queryFn: fetchOpenApiDocument,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    retry: 1,
  })
}

export function useApiCall() {
  const queryClient = useQueryClient()

  return useMutation<ApiCallResult, NormalizedError, ApiCallRequest>({
    mutationFn: callApi,
    onSuccess: () => {
      // A command may have changed the state of the system: the console reads
      // it again instead of keeping a card that lies.
      void queryClient.invalidateQueries({ queryKey: ['status'] })
      void queryClient.invalidateQueries({ queryKey: ['cameras'] })
    },
  })
}
