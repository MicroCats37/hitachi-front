import { useState } from 'react'

import { ConfirmDialog } from '@/components'
import { Button } from '@/components/ui/button'
import { useCameraControl } from '@/features/cameras/hooks'
import type { CameraView } from '@/features/cameras/types'

type CameraControlBarProps = {
  camera: CameraView
  onOpenSettings?: () => void
}

/**
 * The command bar of a camera. Every action with a hardware side effect goes
 * through an explicit confirmation, and a reserved camera has no active
 * controls at all (guide §5).
 */
export function CameraControlBar({ camera, onOpenSettings }: CameraControlBarProps) {
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const control = useCameraControl()

  if (!camera.enabled) {
    return (
      <p className="text-xs text-muted-foreground">
        Reserved camera — the controls stay inactive until it is enabled in the AGX configuration.
      </p>
    )
  }

  const request = (action: string) => () => setPendingAction(action)

  const close = () => setPendingAction(null)

  const runConfirmed = (action: 'record-start' | 'record-stop' | 'disconnect') => {
    const variables = { cameraId: camera.id }

    if (action === 'record-start') {
      control.startRecording.mutate(variables)
    }

    if (action === 'record-stop') {
      control.stopRecording.mutate(variables)
    }

    if (action === 'disconnect') {
      control.disconnect.mutate(variables)
    }

    close()
  }

  const failure =
    control.connect.error ??
    control.disconnect.error ??
    control.startStream.error ??
    control.stopStream.error ??
    control.startRecording.error ??
    control.stopRecording.error ??
    null

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {camera.connected ? (
          <Button
            disabled={control.disconnect.isPending}
            size="sm"
            type="button"
            variant="outline"
            onClick={request('disconnect')}
          >
            Disconnect
          </Button>
        ) : (
          <Button
            disabled={control.connect.isPending}
            size="sm"
            type="button"
            onClick={() => control.connect.mutate({ cameraId: camera.id })}
          >
            {control.connect.isPending ? 'Connecting...' : 'Connect'}
          </Button>
        )}

        {camera.streaming ? (
          <Button
            disabled={control.stopStream.isPending}
            size="sm"
            type="button"
            variant="outline"
            onClick={() => control.stopStream.mutate({ cameraId: camera.id })}
          >
            Stop stream
          </Button>
        ) : (
          <Button
            disabled={!camera.connected || control.startStream.isPending}
            size="sm"
            type="button"
            variant="outline"
            onClick={() => control.startStream.mutate({ cameraId: camera.id })}
          >
            {control.startStream.isPending ? 'Starting...' : 'Start stream'}
          </Button>
        )}

        {camera.recording ? (
          <Button
            disabled={control.stopRecording.isPending}
            size="sm"
            type="button"
            variant="destructive"
            onClick={request('record-stop')}
          >
            Stop recording
          </Button>
        ) : (
          <Button
            disabled={!camera.connected || control.startRecording.isPending}
            size="sm"
            type="button"
            variant="destructive"
            onClick={request('record-start')}
          >
            {control.startRecording.isPending ? 'Starting...' : 'Start recording'}
          </Button>
        )}

        {onOpenSettings ? (
          <Button
            disabled={!camera.connected}
            size="sm"
            type="button"
            variant="ghost"
            onClick={onOpenSettings}
          >
            Settings
          </Button>
        ) : null}
      </div>

      {failure ? (
        <p className="text-xs text-destructive" role="alert">
          {failure.message}
        </p>
      ) : null}

      <ConfirmDialog
        confirmLabel="Start recording"
        description={`${camera.label} will start writing to its own card. The recording stays on the camera until it is transferred.`}
        open={pendingAction === 'record-start'}
        title="Start recording?"
        onConfirm={() => runConfirmed('record-start')}
        onOpenChange={(open) => (open ? undefined : close())}
      />

      <ConfirmDialog
        confirmLabel="Stop recording"
        description={`The recording on ${camera.label} is finalized on the camera card.`}
        open={pendingAction === 'record-stop'}
        title="Stop recording?"
        onConfirm={() => runConfirmed('record-stop')}
        onOpenChange={(open) => (open ? undefined : close())}
      />

      <ConfirmDialog
        confirmLabel="Disconnect"
        description={`${camera.label} loses its control session. Streaming and recording stop.`}
        destructive
        open={pendingAction === 'disconnect'}
        title="Disconnect camera?"
        onConfirm={() => runConfirmed('disconnect')}
        onOpenChange={(open) => (open ? undefined : close())}
      />
    </div>
  )
}
