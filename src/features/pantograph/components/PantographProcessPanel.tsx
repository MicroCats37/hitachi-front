import { useCallback, useEffect, useState } from 'react'

import { PanelCard } from '@/components'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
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
import type { PantographCalibration } from '@/features/pantograph/schemas'
import type { VideoItem } from '@/features/videos/schemas'

import { CalibrationEditor } from './CalibrationEditor'
import { PantographPreview } from './PantographPreview'

type PantographProcessPanelProps = {
  video: VideoItem
}

const ASSUMED_FRAME = { width: 1280, height: 720 }

/**
 * Runs the pantograph worker of a camera over one stored clip, and lets the
 * operator calibrate (ROI + work axis) right on the processed feed.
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

  const canProcess = Boolean(cameraId) && Boolean(sourceFile)
  const streaming = status.data?.source_state === 'streaming'
  const frames = status.data?.frames_processed ?? null
  const fps = status.data?.processed_fps ?? null
  const problems = calibrationProblems(calibration)

  return (
    <PanelCard
      description="Run the pantograph detector of a camera over this clip."
      title="Pantograph"
    >
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Processes this clip with the pantograph worker of {cameraId}. Then
          draw the search area and the work axis on the processed feed.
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
          <p className="text-xs text-destructive" role="alert">
            {control.error.message}
          </p>
        ) : null}

        {status.data ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={streaming ? 'default' : 'outline'}>
              {(status.data.source_state ?? 'stopped').toUpperCase()}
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

        {streaming ? (
          <PantographPreview
            active
            cameraId={cameraId}
            label={cameraId}
            revision={control.revision}
            onFrameSize={setFrameSize}
            overlay={
              <CalibrationEditor
                calibration={calibration}
                frameHeight={frameSize.height}
                frameWidth={frameSize.width}
                onChange={handleCalibrationChange}
              />
            }
          />
        ) : null}

        {streaming ? (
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
