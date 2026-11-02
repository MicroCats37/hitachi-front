import { useQuery } from '@tanstack/react-query'

import { getImuHistory, getVibrationHistory } from '@/features/telemetry/services'

export const telemetryHistoryKeys = {
  all: ['telemetry-history'] as const,
  imu: (limit: number) => [...telemetryHistoryKeys.all, 'imu', limit] as const,
  vibration: (limit: number) => [...telemetryHistoryKeys.all, 'vibration', limit] as const,
}

const REFRESH_MS = 30_000

export function useImuHistory(limit = 500) {
  return useQuery({
    queryKey: telemetryHistoryKeys.imu(limit),
    queryFn: () => getImuHistory(limit),
    staleTime: REFRESH_MS,
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: false,
    retry: 1,
  })
}

export function useVibrationHistory(limit = 500) {
  return useQuery({
    queryKey: telemetryHistoryKeys.vibration(limit),
    queryFn: () => getVibrationHistory(limit),
    staleTime: REFRESH_MS,
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: false,
    retry: 1,
  })
}
