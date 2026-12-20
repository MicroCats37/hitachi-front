import { Badge } from '@/components/ui/badge'
import type { CameraView } from '@/features/cameras/types'

type CameraMetaRowProps = {
  camera: CameraView
}

function BatteryLabel({ camera }: { camera: CameraView }) {
  if (camera.batteryPercent === null) {
    return <span className="text-muted-foreground">Battery -</span>
  }

  return (
    <span className="text-muted-foreground">
      Battery {camera.batteryPercent}%
      {camera.charging ? ' (charging)' : ''}
      {camera.overheating ? ' (overheating)' : ''}
    </span>
  )
}

/**
 * The facts the live video does not tell: the battery, the serial, the
 * address and the badges of what the camera is doing right now.
 *
 * They live in their own component because the cameras page shows them next
 * to the pantograph worker, in a different card.
 */
export function CameraMetaRow({ camera }: CameraMetaRowProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <BatteryLabel camera={camera} />
        {camera.serial ? (
          <span className="text-muted-foreground">Serial {camera.serial}</span>
        ) : null}
        {camera.ip ? <span className="text-muted-foreground">IP {camera.ip}</span> : null}
        {camera.recording ? <Badge variant="destructive">RECORDING</Badge> : null}
        {camera.streaming ? <Badge variant="secondary">STREAMING</Badge> : null}
        {!camera.nxOnline ? <Badge variant="outline">NX OFFLINE</Badge> : null}
      </div>

      {camera.notes ? <p className="text-xs text-muted-foreground">{camera.notes}</p> : null}
    </>
  )
}
