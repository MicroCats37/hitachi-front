import { PanelCard, StatusBadge } from '@/components'
import { useTelemetryStream } from '@/features/telemetry/hooks'

import { TelemetryEmptyState } from './TelemetryEmptyState'

export function TelemetryStatusPanel() {
  const {
    status,
    statusDetail,
    linkState,
    deliveryMode,
    bridgeError,
    invalidFrames,
    availability,
    utcNs,
    sampleId,
  } = useTelemetryStream()

  const variant =
    status === 'disabled'
      ? 'disabled'
      : status === 'blocked'
        ? 'blocked'
        : status === 'offline'
          ? 'offline'
          : availability.hasPosition
            ? null
            : 'waiting'

  return (
    <PanelCard description="Connection state of the sensor WebSocket." title="Telemetry">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StatusBadge label="Sensor socket" state={linkState} />
        {deliveryMode ? (
          <StatusBadge label="Delivery" state={deliveryMode === 'live' ? 'online' : 'degraded'} />
        ) : null}
        {utcNs ? (
          <span className="text-xs text-muted-foreground tabular-nums">utc_ns {utcNs}</span>
        ) : null}
        {invalidFrames > 0 ? (
          <span className="text-xs text-muted-foreground">{invalidFrames} invalid frames dropped</span>
        ) : null}
      </div>
      {variant ? <TelemetryEmptyState variant={variant} /> : null}
      {bridgeError ? (
        <p className="mt-3 text-xs text-rose-300">Edge gateway: {bridgeError}</p>
      ) : null}
      {sampleId ? (
        <p className="mt-3 text-xs text-muted-foreground">sample {sampleId}</p>
      ) : null}
      {statusDetail ? <p className="mt-3 text-xs text-muted-foreground">{statusDetail}</p> : null}
    </PanelCard>
  )
}
