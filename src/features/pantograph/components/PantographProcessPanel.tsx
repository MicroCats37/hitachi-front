import { PanelCard } from '@/components'
import { Button } from '@/components/ui/button'
import { usePantographControl } from '@/features/pantograph/hooks'
import type { VideoItem } from '@/features/videos/schemas'

type PantographProcessPanelProps = {
  video: VideoItem
}

/**
 * Runs the pantograph worker of a camera over one stored clip.
 *
 * The clip is identified by its catalog path (relative to the media root of
 * the AGX); the worker processes it and the result shows in the Pantograph
 * section of the Cameras page.
 */
export function PantographProcessPanel({ video }: PantographProcessPanelProps) {
  const cameraId = video.camera_id
  const sourceFile = video.relative_path ?? null
  const control = usePantographControl(cameraId)

  const canProcess = Boolean(cameraId) && Boolean(sourceFile)

  return (
    <PanelCard
      description="Run the pantograph detector of a camera over this clip."
      title="Pantograph"
    >
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">
          Processes this clip with the pantograph worker of {cameraId}. The
          result shows in the Pantograph section of the Cameras page.
        </p>

        <Button
          disabled={!canProcess || control.isPending}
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
          <p className="text-xs text-destructive">{control.error.message}</p>
        ) : null}
      </div>
    </PanelCard>
  )
}
