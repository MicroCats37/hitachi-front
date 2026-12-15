import { PanelCard, StatusBadge } from '@/components'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CameraControlBar } from '@/features/cameras/components/CameraControlBar'
import { CameraMediaPanel } from '@/features/cameras/components/CameraMediaPanel'
import { CameraPlayer } from '@/features/cameras/components/CameraPlayer'
import { useCameraControl } from '@/features/cameras/hooks'
import type { CameraView } from '@/features/cameras/types'

type CameraExpandDialogProps = {
  camera: CameraView
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The clips already in the AGX catalog, so the panel can mark what is pending. */
  transferredNames?: Set<string>
}

function DetailRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="contents">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{value ?? '-'}</dd>
    </div>
  )
}

/**
 * The full camera surface: live video, the device facts, the commands and
 * the media that still lives on the camera card.
 */
export function CameraExpandDialog({
  camera,
  open,
  onOpenChange,
  transferredNames,
}: CameraExpandDialogProps) {
  const control = useCameraControl()

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto [scrollbar-gutter:stable] sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{camera.label}</DialogTitle>
          <DialogDescription>
            {camera.model ?? 'Camera'} - serial {camera.serial ?? 'unknown'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label={camera.label} state={camera.state} />
          </div>

          {camera.mediaPath && camera.enabled ? (
            <CameraPlayer
              active={camera.connected}
              label={camera.label}
              path={camera.mediaPath}
              publishing={camera.streaming}
            />
          ) : null}

          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
            <DetailRow label="Model" value={camera.model} />
            <DetailRow label="Serial" value={camera.serial} />
            <DetailRow label="Full serial" value={camera.fullSerial} />
            <DetailRow label="Firmware" value={camera.firmware} />
            <DetailRow label="Role" value={camera.role} />
            <DetailRow label="IP" value={camera.ip} />
            <DetailRow label="Media path" value={camera.mediaPath} />
            <DetailRow
              label="Battery"
              value={camera.batteryPercent === null ? null : `${camera.batteryPercent}%`}
            />
            <DetailRow label="Notes" value={camera.notes} />
          </dl>

          <CameraControlBar camera={camera} />

          <PanelCard description="Files still stored on the camera card." title="Camera media">
            <CameraMediaPanel
              camera={camera}
              transferredNames={transferredNames}
              onStopStream={() => control.stopStream.mutate({ cameraId: camera.id })}
            />
          </PanelCard>
        </div>
      </DialogContent>
    </Dialog>
  )
}
