import { useState } from 'react'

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
import { CameraSettingsDialog } from '@/features/cameras/components/CameraSettingsDialog'
import { useCameraControl } from '@/features/cameras/hooks'
import type { CameraView } from '@/features/cameras/types'

type CameraExpandDialogProps = {
  camera: CameraView
  open: boolean
  onOpenChange: (open: boolean) => void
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
export function CameraExpandDialog({ camera, open, onOpenChange }: CameraExpandDialogProps) {
  const [showSettings, setShowSettings] = useState(false)
  const control = useCameraControl()

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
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
            <CameraPlayer label={camera.label} path={camera.mediaPath} />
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

          <CameraControlBar camera={camera} onOpenSettings={() => setShowSettings(true)} />

          <PanelCard description="Files still stored on the camera card." title="Camera media">
            <CameraMediaPanel
              camera={camera}
              onStopStream={() => control.stopStream.mutate({ cameraId: camera.id })}
            />
          </PanelCard>
        </div>

        {showSettings ? (
          <CameraSettingsDialog camera={camera} onOpenChange={setShowSettings} open />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
