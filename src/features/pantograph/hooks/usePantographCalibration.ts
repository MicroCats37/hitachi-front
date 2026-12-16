import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type {
  PantographCalibration,
  PantographCalibrationResponse,
} from '@/features/pantograph/schemas'
import { fetchCalibration, saveCalibration } from '@/features/pantograph/services'
import type { NormalizedError } from '@/lib/error-handler'

import { pantographKeys } from './queries'

/**
 * The saved calibration of one camera, or `null` while it has none.
 */
export function usePantographCalibration(cameraId: string | null | undefined) {
  return useQuery<PantographCalibrationResponse, NormalizedError>({
    queryKey: pantographKeys.calibration(cameraId ?? ''),
    queryFn: () => fetchCalibration(cameraId as string),
    enabled: Boolean(cameraId),
    staleTime: 30_000,
    retry: 1,
  })
}

/**
 * Persists the calibration the operator drew in the editor.
 */
export function useSaveCalibration() {
  const queryClient = useQueryClient()

  return useMutation<
    PantographCalibrationResponse,
    NormalizedError,
    { cameraId: string; calibration: PantographCalibration }
  >({
    mutationFn: ({ cameraId, calibration }) => saveCalibration(cameraId, calibration),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: pantographKeys.calibration(variables.cameraId),
      })
    },
  })
}
