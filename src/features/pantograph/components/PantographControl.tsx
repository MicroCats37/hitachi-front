import { StatusBadge } from '@/components'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { PantographStatus } from '@/features/pantograph/schemas'
import type { ServiceState } from '@/shared/types'

type PantographControlProps = {
  label: string
  status: PantographStatus | null
  isPending: boolean
  errorMessage: string | null
  onStart: () => void
  onStop: () => void
}

const sourceStateLabel: Record<string, ServiceState> = {
  streaming: 'online',
  connecting: 'degraded',
  reconnecting: 'degraded',
  stopped: 'offline',
  error: 'offline',
}

const sourceStateText: Record<string, string> = {
  streaming: 'STREAMING',
  connecting: 'CONNECTING',
  reconnecting: 'RECONNECTING',
  stopped: 'STOPPED',
  error: 'ERROR',
}

/**
 * The angle is only published as a number when it means something:
 *
 * - `ok`: the detector is validated and the value is usable.
 * - `unvalidated`: the value comes from a heuristic detector that has not
 *   been validated against a real camera, so it is labelled as such.
 * - `unavailable`: there is no geometry, and the panel says so instead of
 *   showing a number nobody can trust.
 */
function AngleReadout({ status }: { status: PantographStatus | null }) {
  const angleState = status?.angle_state ?? 'unavailable'
  const angle = status?.angle_degrees ?? null
  const confidence = status?.confidence ?? null

  if (angleState === 'unavailable' || angle === null) {
    return <Badge variant="outline">ANGLE UNAVAILABLE</Badge>
  }

  const formatted = `${angle.toFixed(1)}°`

  if (angleState === 'unvalidated') {
    return (
      <Badge variant="secondary">
        ANGLE {formatted} (UNVALIDATED)
        {confidence !== null ? ` · ${(confidence * 100).toFixed(0)}%` : ''}
      </Badge>
    )
  }

  return (
    <Badge>
      ANGLE {formatted}
      {confidence !== null ? ` · ${(confidence * 100).toFixed(0)}%` : ''}
    </Badge>
  )
}

/**
 * The centrality of the contact on the work axis.
 *
 * The position is measured from the start of the axis and the offset from
 * its middle, so the operator reads a signed number. A contact outside the
 * axis is not rounded into range: the badge says so.
 */
function CentralityReadout({ status }: { status: PantographStatus | null }) {
  const centralityState = status?.centrality_state ?? 'unavailable'
  const position = status?.position_mm ?? null
  const offset = status?.offset_mm ?? null
  const inRange = status?.centrality_in_range ?? null

  if (centralityState === 'unavailable' || position === null || offset === null) {
    return <Badge variant="outline">POSITION UNAVAILABLE</Badge>
  }

  const label = `POSITION ${position.toFixed(1)} mm · OFFSET ${offset >= 0 ? '+' : ''}${offset.toFixed(1)} mm`

  if (inRange === false) {
    return <Badge variant="secondary">{label} (OUT OF RANGE)</Badge>
  }

  if (centralityState === 'unvalidated') {
    return <Badge variant="secondary">{label} (UNVALIDATED)</Badge>
  }

  return <Badge>{label}</Badge>
}

/**
 * The control surface of the pantograph worker: start, stop and the numbers
 * the operator needs to trust the preview.
 */
export function PantographControl({
  label,
  status,
  isPending,
  errorMessage,
  onStart,
  onStop,
}: PantographControlProps) {
  const sourceState = status?.source_state ?? 'stopped'
  const streaming = sourceState === 'streaming'

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge label={label} state={sourceStateLabel[sourceState] ?? 'unknown'} />
        <Badge variant="outline">{sourceStateText[sourceState] ?? sourceState.toUpperCase()}</Badge>
        <CentralityReadout status={status} />
        <AngleReadout status={status} />
        {status?.processed_fps ? (
          <Badge variant="outline">{status.processed_fps.toFixed(1)} FPS</Badge>
        ) : null}
        {status?.latency_ms !== null && status?.latency_ms !== undefined ? (
          <Badge variant="outline">{status.latency_ms.toFixed(1)} ms</Badge>
        ) : null}
      </div>

      {status?.validity_reason ? (
        <p className="text-xs text-muted-foreground">{status.validity_reason}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          className="min-h-11"
          disabled={isPending || streaming}
          size="sm"
          type="button"
          onClick={onStart}
        >
          Start worker
        </Button>
        <Button
          className="min-h-11"
          disabled={isPending || !streaming}
          size="sm"
          type="button"
          variant="outline"
          onClick={onStop}
        >
          Stop worker
        </Button>
      </div>

      {status?.last_error ? (
        <p className="text-xs text-destructive">{status.last_error}</p>
      ) : null}

      {errorMessage ? <p className="text-xs text-destructive">{errorMessage}</p> : null}
    </div>
  )
}
