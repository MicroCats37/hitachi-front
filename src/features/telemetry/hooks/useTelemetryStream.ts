import { useMemo } from 'react'

import { useLatestTelemetry } from '@/features/telemetry/hooks/useLatestTelemetry'
import type { TelemetryAvailability, TelemetryLinkState } from '@/features/telemetry/types'
import type { SensorSocketStatus } from '@/lib/sensor-socket'

export type UseTelemetryStreamResult = {
  status: SensorSocketStatus
  statusDetail: string | null
  linkState: TelemetryLinkState
  deliveryMode: 'live' | 'replay' | null
  bridgeError: string | null
  invalidFrames: number
  availability: TelemetryAvailability
  utcNs: string | null
  sampleId: string | null
}

function toLinkState(status: SensorSocketStatus): TelemetryLinkState {
  switch (status) {
    case 'open':
      return 'online'
    case 'connecting':
      return 'unknown'
    case 'blocked':
      return 'blocked'
    case 'offline':
      return 'offline'
    case 'disabled':
    case 'closed':
      return 'unknown'
  }
}

export function useTelemetryStream(): UseTelemetryStreamResult {
  const { status, statusDetail, deliveryMode, bridgeError, latestFrame, invalidFrames } =
    useLatestTelemetry()

  return useMemo(
    () => ({
      status,
      statusDetail,
      linkState: toLinkState(status),
      deliveryMode,
      bridgeError,
      invalidFrames,
      availability: {
        hasPosition:
          latestFrame?.position?.lat !== null && latestFrame?.position?.lat !== undefined,
        hasImu: latestFrame?.icm20948 !== null && latestFrame?.icm20948 !== undefined,
      },
      utcNs: latestFrame?.timestamp?.utc_ns ?? null,
      sampleId: latestFrame?.sample_id ?? null,
    }),
    [status, statusDetail, deliveryMode, bridgeError, invalidFrames, latestFrame],
  )
}
