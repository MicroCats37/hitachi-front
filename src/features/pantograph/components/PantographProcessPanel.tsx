import { PanelCard } from '@/components'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { usePantographControl, usePantographStatus } from '@/features/pantograph/hooks'
import type { VideoItem } from '@/features/videos/schemas'

import { PantographPreview } from './PantographPreview'

type PantographProcessPanelProps = {
  video: VideoItem
}

/**
 * Runs the pantograph worker of a camera over one stored clip, and shows the
 * live result right here: the worker state, the frame count and the processed
 * feed once it is streaming.
 */
export function PantographProcessPanel({ video }: PantographProcessPanelProps) {
  const cameraId = video.camera_id
  const sourceFile = video.relative_path ?? null
  const control = usePantographControl(cameraId)
  const status = usePantographStatus(cameraId)

  const canProcess = Boolean(cameraId) && Boolean(sourceFile)
  const streaming = status.data?.source_state === 'streaming'
  const frames = status.data?.frames_processed ?? null
  const fps = status.data?.processed_fps ?? null

  return (
    <PanelCard
      description="Run the pantograph detector of a camera over this clip."
      title="Pantograph"
    >
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Processes this clip with the pantograph worker of {cameraId}.
        </p>

        <Button
          disabled={!canProcess || control.isPending || streaming}
          size="sm"
          type="button"
          onClick={() => control.start.mutate({ sourceFile })}
        >
          {control.isPending ? 'Starting...' : 'Process with the worker'}
        </Button>

        {!canProcess ? (
          <p className="text-xs text-muted-foreground">
            This clip has no catalog path to process.
          </p>
        ) : null}

        {control.error ? (
          <p className="text-xs text-destructive" role="alert">
            {control.error.message}
          </p>
        ) : null}

        {status.data ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={streaming ? 'default' : 'outline'}>
              {(status.data.source_state ?? 'stopped').toUpperCase()}
            </Badge>
            {frames !== null && frames > 0 ? (
              <Badge variant="outline">{frames} frames</Badge>
            ) : null}
            {fps !== null && fps > 0 ? (
              <Badge variant="outline">{fps.toFixed(1)} fps</Badge>
            ) : null}
          </div>
        ) : null}

        {status.data?.last_error ? (
          <p className="text-xs text-destructive" role="alert">
            {status.data.last_error}
          </p>
        ) : null}

        {streaming ? (
          <PantographPreview
            active
            cameraId={cameraId}
            label={cameraId}
            revision={control.revision}
          />
        ) : null}
      </div>
    </PanelCard>
  )
}
