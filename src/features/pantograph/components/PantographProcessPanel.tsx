import { useCallback, useEffect, useState } from 'react'

import { ErrorState, PanelCard } from '@/components'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  useFeedRevision,
  usePantographCalibration,
  usePantographControl,
  usePantographStatus,
  useSaveCalibration,
} from '@/features/pantograph/hooks'
import {
  calibrationProblems,
  defaultCalibration,
  formatMillimetres,
  formatNormalized,
} from '@/features/pantograph/lib'
import type {
  PantographCalibration,
  PantographSourceState,
} from '@/features/pantograph/schemas'
import type { VideoItem } from '@/features/videos/schemas'

import { CalibrationEditor } from './CalibrationEditor'
import { PantographModeToggle } from './PantographModeToggle'
import type { PantographMode } from './PantographModeToggle'
import { PantographPreview } from './PantographPreview'

type PantographProcessPanelProps = {
  video: VideoItem
}

/**
 * Where the worker takes the frames from.
 *
 * `clip` sends the path of the clip and the worker processes the file.
 * `rtsp` sends no path at all and the worker opens the live stream of the
 * camera, exactly like the camera panel does.
 */
type SourceMode = 'clip' | 'rtsp'

const ASSUMED_FRAME = { width: 1280, height: 720 }

/**
 * Runs the pantograph worker of a camera over one stored clip or over the
 * live stream of the camera, and lets the operator calibrate (ROI + work
 * axis) right on the processed feed.
 *
 * Everything happens here, so no camera needs to be connected: the clip is
 * the source, and the calibration is drawn over the processed image and
 * saved to the AGX (PUT). The worker applies it without a restart.
 */
export function PantographProcessPanel({ video }: PantographProcessPanelProps) {
  const cameraId = video.camera_id
  const sourceFile = video.relative_path ?? null
  const control = usePantographControl(cameraId)
  const status = usePantographStatus(cameraId)
  const serverCalibration = usePantographCalibration(cameraId)
  const save = useSaveCalibration()

  const [calibration, setCalibration] = useState<PantographCalibration>(() =>
    defaultCalibration(cameraId),
  )
  const [dirty, setDirty] = useState(false)
  const [frameSize, setFrameSize] = useState(ASSUMED_FRAME)
  const [notice, setNotice] = useState<string | null>(null)
  const [mode, setMode] = useState<PantographMode>('preview')
  const [source, setSource] = useState<SourceMode>('clip')

  useEffect(() => {
    const server = serverCalibration.data?.calibration
    if (server && !dirty) {
      setCalibration(server)
    }
  }, [serverCalibration.data, dirty])

  const handleCalibrationChange = useCallback((next: PantographCalibration) => {
    setCalibration(next)
    setDirty(true)
  }, [])

  const handleSave = useCallback(() => {
    save.mutate(
      { cameraId, calibration },
      {
        onSuccess: () => {
          setDirty(false)
          setNotice('Calibration saved to the AGX.')
        },
        onError: (error) => setNotice(error.message),
      },
    )
  }, [save, cameraId, calibration])

  const calibrating = mode === 'calibrate'
  const live = source === 'rtsp'
  const canProcess = Boolean(cameraId) && (live || Boolean(sourceFile))
  const sourceState: PantographSourceState = status.data?.source_state ?? 'stopped'
  const streaming = sourceState === 'streaming'
  const frames = status.data?.frames_processed ?? null
  const fps = status.data?.processed_fps ?? null
  const problems = calibrationProblems(calibration)
  const statusError = status.error

  // The zoom of the search area crops the pixels the worker sent, so it
  // follows the calibration the worker applied: the saved one when there is
  // one, the draft of the panel otherwise.
  const roi = serverCalibration.data?.calibration?.roi ?? calibration.roi

  // The tag cannot know that its frame is stale: Chrome freezes the last
  // frame of a dead stream without firing an error. The polled state can,
  // so the revision of the feed follows the signature of the status.
  const pollSignature = `${sourceState}|${status.data?.last_error ?? ''}`
  const pollRevision = useFeedRevision(pollSignature)
  const revision = control.revision + pollRevision

  return (
    <PanelCard
      action={<PantographModeToggle mode={mode} onModeChange={setMode} />}
      description="Run the pantograph detector of a camera over this clip or over its live stream."
      title="Pantograph"
    >
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">
          {live
            ? `Streams the live source of ${cameraId} through the pantograph worker.`
            : `Processes this clip with the pantograph worker of ${cameraId}.`}{' '}
          Switch to Calibrate to draw the search area and the work axis on the
          processed feed.
        </p>

        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="pantograph-source">Source</Label>
            <Select
              onValueChange={(value) => setSource(value === 'rtsp' ? 'rtsp' : 'clip')}
              value={source}
            >
              <SelectTrigger className="w-full min-w-44" id="pantograph-source">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="clip">This clip</SelectItem>
                <SelectItem value="rtsp">Live RTSP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            disabled={!canProcess || control.isPending}
            size="sm"
            type="button"
            onClick={() => control.start.mutate(live ? {} : { sourceFile })}
          >
            {control.isPending
              ? 'Starting...'
              : live
                ? 'Stream live with the worker'
                : 'Process with the worker'}
          </Button>
        </div>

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

        {status.isError && statusError ? (
          <div className="space-y-2">
            <ErrorState
              description={statusError.message}
              title="The pantograph worker status is unavailable"
            />
            {statusError.kind === 'contract' && statusError.issues.length > 0 ? (
              <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                {statusError.issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {status.data ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={streaming ? 'default' : 'outline'}>
              {status.data.source_state.toUpperCase()}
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

        {sourceState !== 'stopped' || calibrating ? (
          <PantographPreview
            calibrating={calibrating}
            cameraId={cameraId}
            label={cameraId}
            revision={revision}
            roi={roi}
            state={sourceState}
            onFrameSize={setFrameSize}
            overlay={
              calibrating ? (
                <CalibrationEditor
                  calibration={calibration}
                  frameHeight={frameSize.height}
                  frameWidth={frameSize.width}
                  onChange={handleCalibrationChange}
                />
              ) : null
            }
          />
        ) : null}

        {calibrating ? (
          <div className="space-y-2 rounded-lg border border-border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Calibration</h3>
              <Button
                className="min-h-8"
                disabled={save.isPending || problems.length > 0}
                size="sm"
                onClick={handleSave}
              >
                {save.isPending ? 'Saving...' : 'Save to AGX'}
              </Button>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Search area</dt>
                <dd className="font-mono">
                  {formatNormalized(calibration.roi.x)},{' '}
                  {formatNormalized(calibration.roi.y)} ·{' '}
                  {formatNormalized(calibration.roi.width)} x{' '}
                  {formatNormalized(calibration.roi.height)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Work axis length</dt>
                <dd className="font-mono">
                  {formatMillimetres(calibration.work_axis.span_mm)}
                </dd>
              </div>
            </dl>

            {problems.length > 0 ? (
              <p className="text-xs text-destructive">{problems[0]}</p>
            ) : null}

            {save.error ? (
              <p className="text-xs text-destructive">{save.error.message}</p>
            ) : null}

            <p className="text-xs text-muted-foreground">
              Drag the rectangle and the two axis handles over the feed. Saving
              stores the calibration on the AGX and the worker applies it
              without a restart.
            </p>
          </div>
        ) : null}

        {notice ? <p className="text-xs text-muted-foreground">{notice}</p> : null}
      </div>
    </PanelCard>
  )
}
