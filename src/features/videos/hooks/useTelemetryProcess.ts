import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { TelemetryStatusResponse } from '@/features/videos/schemas'
import {
  fetchTelemetryStatus,
  fetchTimeAlignment,
  processTelemetry,
} from '@/features/videos/services'
import type { NormalizedError } from '@/lib/error-handler'

import { videoKeys } from './queries'

export function telemetryKeys(cameraId: string, filename: string) {
  return [...videoKeys.all, 'telemetry', cameraId, filename] as const
}

/**
 * The state of the telemetry of a clip: which artefacts exist and how the
 * video time was aligned with the GNSS time.
 */
export function useTelemetryStatus(
  cameraId: string | null | undefined,
  filename: string | null | undefined,
) {
  return useQuery<TelemetryStatusResponse, NormalizedError>({
    queryKey: telemetryKeys(cameraId ?? '', filename ?? ''),
    queryFn: () => fetchTelemetryStatus(cameraId ?? '', filename ?? ''),
    enabled: Boolean(cameraId) && Boolean(filename),
    // The artefacts only change when the clip is processed.
    staleTime: 30_000,
    retry: 0,
  })
}

/**
 * Extracts the telemetry of a clip.
 *
 * Until it has run, the per-frame telemetry and the alignment answer 404 for
 * the clip, so the panel offers it as an action instead of guessing.
 */
export function useTelemetryProcess() {
  const queryClient = useQueryClient()

  return useMutation<
    TelemetryStatusResponse,
    NormalizedError,
    { cameraId: string; filename: string }
  >({
    mutationFn: ({ cameraId, filename }) => processTelemetry(cameraId, filename),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: telemetryKeys(variables.cameraId, variables.filename),
      })
      // The catalog carries `telemetry_processed`, so it is read again.
      void queryClient.invalidateQueries({ queryKey: videoKeys.all })
    },
  })
}

export { fetchTimeAlignment }
