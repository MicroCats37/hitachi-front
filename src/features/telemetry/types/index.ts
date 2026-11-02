import type { ServiceState } from '@/shared/types'

export type TelemetryLinkState = ServiceState

export type TelemetryAvailability = {
  /** True when the frame carries a usable position. */
  hasPosition: boolean
  /** True when the IMU has delivered at least one sample. */
  hasImu: boolean
}
