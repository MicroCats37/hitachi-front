import { EmptyState, PanelCard, StatusBadge } from '@/components'
import { Button } from '@/components/ui/button'
import { CameraControlBar } from '@/features/cameras/components/CameraControlBar'
import { CameraMetaRow } from '@/features/cameras/components/CameraMetaRow'
import { CameraPlayer } from '@/features/cameras/components/CameraPlayer'
import type { CameraView } from '@/features/cameras/types'

type CameraCardProps = {
  camera: CameraView
  onExpand?: () => void
}

/**
 * The camera card is the control surface: live video, the state of the
 * device, and the commands the operator can fire.
 */
export function CameraCard({ camera, onExpand }: CameraCardProps) {
  return (
    <PanelCard
      action={
        <div className="flex items-center gap-2">
          <StatusBadge label={camera.label} state={camera.state} />
          {onExpand ? (
            <Button
              aria-label={`Expand ${camera.label}`}
              className="min-h-11"
              size="sm"
              type="button"
              variant="outline"
              onClick={onExpand}
            >
              Expand
            </Button>
          ) : null}
        </div>
      }
      description={
        camera.model
          ? `${camera.model}${camera.firmware ? ` - firmware ${camera.firmware}` : ''}`
          : undefined
      }
      title={camera.label}
    >
      <div className="space-y-4">
        {camera.mediaPath && camera.enabled ? (
          <CameraPlayer
            active={camera.connected}
            label={camera.label}
            path={camera.mediaPath}
            publishing={camera.streaming}
          />
        ) : (
          <EmptyState
            description={
              camera.enabled
                ? 'No MediaMTX path is published for this camera.'
                : 'The camera is reserved and publishes no stream.'
            }
            title="NO STREAM"
          />
        )}

        <CameraMetaRow camera={camera} />

        <CameraControlBar camera={camera} />
      </div>
    </PanelCard>
  )
}
