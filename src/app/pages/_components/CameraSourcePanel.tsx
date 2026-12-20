import type { ReactNode } from 'react'

import { PanelCard, StatusBadge } from '@/components'
import { Button } from '@/components/ui/button'
import { PantographPreview } from '@/features/pantograph/components'
import {
  useFeedRevision,
  usePantographControl,
  usePantographStatus,
} from '@/features/pantograph/hooks'
import type { ServiceState } from '@/shared/types'

type WorkerColumnProps = {
  cameraId: string
  label: string
  /** The source publishes a live stream the worker can consume. */
  sourceStreaming: boolean
  /** Why the worker cannot start yet. */
  sourceHint: string | null
}

/** How the state of the worker is shown to the operator. */
const workerStateLabel: Record<string, ServiceState> = {
  streaming: 'online',
  connecting: 'degraded',
  reconnecting: 'degraded',
  stopped: 'offline',
  error: 'offline',
}

/**
 * The processed side of a source: what the pantograph worker makes of it.
 *
 * The worker consumes the live stream of the source, so it has nothing to do
 * until the source publishes. The Start command therefore stays disabled
 * while the source is silent, and the reason is written under the buttons.
 */
function WorkerColumn({ cameraId, label, sourceStreaming, sourceHint }: WorkerColumnProps) {
  const status = usePantographStatus(cameraId)
  const control = usePantographControl(cameraId)

  const state = status.data?.source_state ?? 'stopped'
  // The tag cannot know that its frame is stale, so the revision follows the
  // signature of the polled status.
  const pollRevision = useFeedRevision(`${state}|${status.data?.last_error ?? ''}`)
  const revision = control.revision + pollRevision

  const notConfigured =
    status.isError && status.error.kind === 'http' && status.error.status === 404
  const running =
    state === 'streaming' || state === 'connecting' || state === 'reconnecting'
  const busy = control.isPending

  const blocked = !sourceStreaming
    ? sourceHint
    : notConfigured
      ? 'The AGX has no pantograph worker configured for this source.'
      : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge label="Worker" state={workerStateLabel[state] ?? 'unknown'} />
        <span className="text-xs text-muted-foreground">
          {running ? `Processing ${label}` : `Not processing ${label}`}
        </span>
      </div>

      <PantographPreview
        cameraId={cameraId}
        label={label}
        revision={revision}
        state={state}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          disabled={busy || running || status.isPending || blocked !== null}
          size="sm"
          type="button"
          onClick={() => control.start.mutate({})}
        >
          {control.start.isPending ? 'Starting...' : 'Start worker'}
        </Button>
        <Button
          disabled={busy || !running}
          size="sm"
          type="button"
          variant="outline"
          onClick={() => control.stop.mutate()}
        >
          {control.stop.isPending ? 'Stopping...' : 'Stop worker'}
        </Button>
      </div>

      {blocked ? (
        <p className="text-xs text-muted-foreground" role="status">
          {blocked}
        </p>
      ) : null}

      {status.isError && !notConfigured ? (
        <p className="text-xs text-destructive" role="alert">
          {status.error.message}
        </p>
      ) : null}

      {control.error ? (
        <p className="text-xs text-destructive" role="alert">
          {control.error.message}
        </p>
      ) : null}
    </div>
  )
}

type CameraSourcePanelProps = {
  /** The id the pantograph worker knows this source by. */
  cameraId: string
  label: string
  title?: string
  description?: string
  action?: ReactNode
  /** The source publishes a live stream the worker can consume. */
  sourceStreaming: boolean
  /** Why the worker cannot start while the source is silent. */
  sourceHint?: string | null
  /** The raw live video of the source. */
  player: ReactNode
  /** The commands of the source itself (stream, recording, connect...). */
  sourceControls?: ReactNode
  /** The facts about the source that the video does not show. */
  children?: ReactNode
}

/**
 * One source of the cameras page: the raw video next to the video the
 * pantograph worker makes of it.
 *
 * The worker lives inside the source it processes, so the operator sees the
 * input and the output of the same stream side by side, and the two halves
 * of the card belong to the same thing.
 */
export function CameraSourcePanel({
  cameraId,
  label,
  title,
  description,
  action,
  sourceStreaming,
  sourceHint = null,
  player,
  sourceControls,
  children,
}: CameraSourcePanelProps) {
  return (
    <PanelCard
      action={action}
      description={description}
      title={title ?? label}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="space-y-4">
          <section className="space-y-2">
            <h3 className="text-sm font-semibold">Live video</h3>
            {player}
          </section>

          {children}
          {sourceControls}
        </div>

        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Video with worker</h3>
          <WorkerColumn
            cameraId={cameraId}
            label={label}
            sourceHint={sourceHint}
            sourceStreaming={sourceStreaming}
          />
        </section>
      </div>
    </PanelCard>
  )
}
