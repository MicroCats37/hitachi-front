import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { useCaptureTitle } from '@/features/cameras/useCaptureTitle'
import { useCameraControl, useCameraVideoMode } from '@/features/cameras/hooks'
import type { CameraPresetResponse } from '@/features/cameras/schemas'
import type { CameraView } from '@/features/cameras/types'

type CameraControlBarProps = {
  camera: CameraView
}

function describeSettings(preset: CameraPresetResponse): string | null {
  const applied = preset.applied ?? preset.target
  const resolution = applied?.resolution
  const fps = applied?.fps
  const lens = applied?.lens

  if (!resolution && fps === null && fps === undefined) {
    return null
  }

  const parts: string[] = []

  if (resolution) {
    parts.push(resolution)
  }

  if (fps !== null && fps !== undefined) {
    parts.push(`${fps} fps`)
  }

  if (lens) {
    parts.push(lens)
  }

  return parts.length > 0 ? parts.join(' · ') : null
}

/**
 * The command bar of a camera.
 *
 * Every control is a **button that does the thing**: there is no manual
 * configuration, because the backend owns the video profiles. The presets
 * choose the mode - 1080p/30 for the stream, 2.7K/120 or 4K/120 for the
 * recording - and the stream or the recording is started right after.
 *
 * The commands are idempotent and reversible, so they are not gated behind a
 * confirmation: pressing one twice is harmless and the opposite button undoes
 * it. Only the actions that touch the recorded footage keep theirs.
 */
export function CameraControlBar({ camera }: CameraControlBarProps) {
  const control = useCameraControl()
  const { title } = useCaptureTitle()
  const [applied, setApplied] = useState<CameraPresetResponse | null>(null)
  const [presetWarning, setPresetWarning] = useState<string | null>(null)
  const [recordingNotice, setRecordingNotice] = useState<string | null>(null)

  // The mode the camera is in right now: this is what a recording would use.
  const mode = useCameraVideoMode(camera.connected ? camera.id : null)

  if (!camera.enabled) {
    return (
      <p className="text-xs text-muted-foreground">
        Reserved camera — the controls stay inactive until it is enabled in the AGX configuration.
      </p>
    )
  }

  const failure =
    control.connect.error ??
    control.disconnect.error ??
    control.stopStream.error ??
    control.stopRecording.error ??
    control.startStream.error ??
    control.startRecording.error ??
    control.start4kRecording.error ??
    null

  const busy =
    control.connect.isPending ||
    control.disconnect.isPending ||
    control.stopStream.isPending ||
    control.stopRecording.isPending

  const appliedLabel = applied ? describeSettings(applied) : null

  const currentMode = mode.data
    ? [
        mode.data.resolution,
        mode.data.fps !== null && mode.data.fps !== undefined
          ? `${mode.data.fps} fps`
          : null,
        mode.data.lens,
      ]
        .filter(Boolean)
        .join(' · ')
    : null
  const captureTitle = title.trim() || undefined

  /**
   * A command that was sent can be carried out even when its answer cannot
   * be read. Telling the operator to repeat it would start a second
   * recording, so the message says what to do instead.
   */
  const failureMessage = failure
    ? failure.kind === 'contract'
      ? `${failure.message}. The command may have been carried out — the state has been refreshed, so check the camera before repeating it.`
      : failure.message
    : null

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {camera.connected ? (
          <Button
            disabled={busy}
            size="sm"
            type="button"
            variant="outline"
            onClick={() => control.disconnect.mutate({ cameraId: camera.id })}
          >
            Disconnect
          </Button>
        ) : (
          <Button
            disabled={busy}
            size="sm"
            type="button"
            onClick={() => control.connect.mutate({ cameraId: camera.id })}
          >
            {control.connect.isPending ? 'Connecting...' : 'Connect'}
          </Button>
        )}

        {camera.streaming ? (
          <Button
            disabled={busy}
            size="sm"
            type="button"
            variant="outline"
            onClick={() => control.stopStream.mutate({ cameraId: camera.id })}
          >
            Stop stream
          </Button>
        ) : (
          <Button
            disabled={
              !camera.connected || camera.recording || busy || control.startStream.isPending
            }
            size="sm"
            type="button"
            variant="outline"
            onClick={() =>
              control.startStream.mutate(
                { cameraId: camera.id, title: captureTitle },
                {
                  onSuccess: (result) => {
                    setApplied(result.preset)
                    setPresetWarning(result.presetError)
                  },
                },
              )
            }
          >
            {control.startStream.isPending ? 'Starting...' : 'Start stream'}
          </Button>
        )}

        {camera.recording ? (
          <Button
            disabled={busy}
            size="sm"
            type="button"
            variant="destructive"
            onClick={() =>
              control.stopRecording.mutate(
                { cameraId: camera.id },
                {
                  onSuccess: () =>
                    setRecordingNotice(
                      'Recording stopped. The MP4 is saved on the camera SD card; open Camera media to transfer it to the AGX.',
                    ),
                },
              )
            }
          >
            Stop recording
          </Button>
        ) : (
          <>
            <Button
              disabled={!camera.connected || camera.streaming || busy || control.startRecording.isPending}
              size="sm"
              type="button"
              variant="destructive"
              onClick={() => {
                control.start4kRecording.reset()
                control.startRecording.mutate(
                  { cameraId: camera.id, title: captureTitle },
                {
                  onSuccess: (result) => {
                    setApplied(result.preset)
                    setRecordingNotice('Recording started. The REC badge confirms the camera is writing to its SD card.')
                  },
                },
                )
              }}
            >
              {control.startRecording.isPending ? 'Starting...' : 'Record 2.7K 120'}
            </Button>

            <Button
              disabled={!camera.connected || camera.streaming || busy || control.start4kRecording.isPending}
              size="sm"
              type="button"
              variant="destructive"
              onClick={() => {
                control.startRecording.reset()
                control.start4kRecording.mutate(
                  { cameraId: camera.id, title: captureTitle },
                {
                  onSuccess: (result) => {
                    setApplied(result.preset)
                    setRecordingNotice('Recording started. The REC badge confirms the camera is writing to its SD card.')
                  },
                },
                )
              }}
            >
              {control.start4kRecording.isPending ? 'Starting...' : 'Record 4K 120'}
            </Button>
          </>
        )}
      </div>

      {appliedLabel ? (
        <p className="text-xs text-muted-foreground">
          Video mode {appliedLabel}. The USB preview stays at 720p.
        </p>
      ) : null}

      {presetWarning ? (
        <p className="text-xs text-amber-300" role="status">
          {presetWarning} The preview is running in the previous mode.
        </p>
      ) : null}

      {currentMode ? (
        <p className="text-xs text-muted-foreground">
          Recording mode {currentMode}. The preview is published at 720p whatever this is.
        </p>
      ) : null}

      {camera.streaming && !camera.recording ? (
        <p className="text-xs text-muted-foreground">
          Stop the stream before recording. This GoPro workflow cannot stream and record at the same time.
        </p>
      ) : null}

      {camera.recording ? (
        <p className="text-xs text-destructive" role="status">
          Recording in progress. The stream stays off while the shutter is open, so the
          recording on the card is never cut. Press Stop recording before reading or
          transferring the video.
        </p>
      ) : recordingNotice ? (
        <p className="text-xs text-muted-foreground" role="status">
          {recordingNotice}
        </p>
      ) : null}

      {failureMessage ? (
        <p className="text-xs text-destructive" role="alert">
          {failureMessage}
        </p>
      ) : null}
    </div>
  )
}
