import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CameraMediaPanel } from '@/features/cameras/components'
import { useCameraList, useCameraControl } from '@/features/cameras/hooks'
import { useTransferredVideoNames, videoKeys } from '@/features/videos/hooks'

/**
 * The footage that still lives on the GoPro cards.
 *
 * The panel belongs to the cameras feature - the card and the transfer are
 * camera resources - and the catalog it feeds belongs to the videos feature.
 * This component is where the two meet: after a transfer lands on the AGX the
 * catalog is read again, and the clip appears in the table above.
 */
export function CameraMediaTransfer() {
  const cameras = useCameraList()
  const control = useCameraControl()
  const queryClient = useQueryClient()
  const transferredNames = useTransferredVideoNames()

  const enabled = (cameras.data ?? []).filter((camera) => camera.enabled)
  const [cameraId, setCameraId] = useState('')
  const activeId = cameraId || enabled[0]?.id || ''
  const camera = enabled.find((entry) => entry.id === activeId) ?? null

  // A transfer lands on the AGX as a new catalog entry, so the catalog is read
  // again and the clip appears in the table above.
  const refreshCatalog = () => {
    void queryClient.invalidateQueries({ queryKey: videoKeys.all })
  }

  if (enabled.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        The AGX reports no enabled camera to read media from.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="camera-media-camera">Camera</Label>
        <Select onValueChange={setCameraId} value={activeId}>
          <SelectTrigger className="min-w-48" id="camera-media-camera">
            <SelectValue placeholder="Select a camera" />
          </SelectTrigger>
          <SelectContent>
            {enabled.map((entry) => (
              <SelectItem key={entry.id} value={entry.id}>
                {entry.label}
                {entry.connected ? '' : ' (offline)'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {camera ? (
        <CameraMediaPanel
          camera={camera}
          onStopStream={() => control.stopStream.mutate({ cameraId: camera.id })}
          onTransferred={refreshCatalog}
          transferredNames={transferredNames}
        />
      ) : null}
    </div>
  )
}
