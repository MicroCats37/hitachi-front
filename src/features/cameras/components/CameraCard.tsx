import { useState } from 'react'

import { EmptyState, PanelCard, StatusBadge } from '@/components'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CameraControlBar } from '@/features/cameras/components/CameraControlBar'
import { CameraPlayer } from '@/features/cameras/components/CameraPlayer'
import { CameraSettingsDialog } from '@/features/cameras/components/CameraSettingsDialog'
import type { CameraView } from '@/features/cameras/types'

type CameraCardProps = {
  camera: CameraView
  onExpand?: () => void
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
 * The camera card is the control surface: live video, the state of the
 * device, and the commands the operator can fire.
 */
export function CameraCard({ camera, onExpand }: CameraCardProps) {
  const [showSettings, setShowSettings] = useState(false)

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
          <CameraPlayer label={camera.label} path={camera.mediaPath} />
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

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <BatteryLabel camera={camera} />
          {camera.serial ? (
            <span className="text-muted-foreground">Serial {camera.serial}</span>
          ) : null}
          {camera.ip ? <span className="text-muted-foreground">IP {camera.ip}</span> : null}
          {camera.recording ? (
            <Badge variant="destructive">RECORDING</Badge>
          ) : null}
          {camera.streaming ? <Badge variant="secondary">STREAMING</Badge> : null}
          {!camera.nxOnline ? <Badge variant="outline">NX OFFLINE</Badge> : null}
        </div>

        {camera.notes ? (
          <p className="text-xs text-muted-foreground">{camera.notes}</p>
        ) : null}

        <CameraControlBar camera={camera} onOpenSettings={() => setShowSettings(true)} />

        {showSettings ? (
          <CameraSettingsDialog camera={camera} onOpenChange={setShowSettings} open />
        ) : null}
      </div>
    </PanelCard>
  )
}
