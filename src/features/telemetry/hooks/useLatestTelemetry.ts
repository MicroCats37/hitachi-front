import { useContext } from 'react'

import { TelemetryContext, type TelemetryContextValue } from '@/features/telemetry/providers'

export function useLatestTelemetry(): TelemetryContextValue {
  const context = useContext(TelemetryContext)

  if (!context) {
    throw new Error('useLatestTelemetry must be used inside a TelemetryProvider')
  }

  return context
}
