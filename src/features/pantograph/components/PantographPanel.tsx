import { useCallback, useRef, useState } from 'react'

import { usePantographControl, usePantographStatus } from '@/features/pantograph/hooks'
import {
  calibrationProblems,
  clearCalibrationDraft,
  defaultCalibration,
  downloadCalibration,
  formatMillimetres,
  formatNormalized,
  parseCalibration,
  readCalibrationDraft,
  writeCalibrationDraft,
} from '@/features/pantograph/lib'
import type { PantographCalibration } from '@/features/pantograph/schemas'
import { Button } from '@/components/ui/button'
import { ErrorState, EmptyState, PanelCard } from '@/components'

import { CalibrationEditor } from './CalibrationEditor'
import { PantographControl } from './PantographControl'
import { PantographPreview } from './PantographPreview'

type PantographPanelProps = {
  cameraId: string
  label: string
}

type PanelMode = 'preview' | 'calibrate'

/** The frame size assumed while the worker is not streaming yet. */
const ASSUMED_FRAME = { width: 1280, height: 720 }

/**
 * The pantograph panel of one camera: the processed preview and the
 * controls of the worker that produces it.
 *
 * The calibration mode draws the search area and the work axis over the
 * real frame, so the operator measures against what the worker sees. The
 * draft lives in the browser; the worker only learns about it through the
 * exported JSON file.
 */
export function PantographPanel({ cameraId, label }: PantographPanelProps) {
  const status = usePantographStatus(cameraId)
  const control = usePantographControl(cameraId)

  const [mode, setMode] = useState<PanelMode>('preview')
  const [calibration, setCalibration] = useState<PantographCalibration>(
    () => readCalibrationDraft(cameraId) ?? defaultCalibration(cameraId),
  )
  const [frameSize, setFrameSize] = useState(ASSUMED_FRAME)
  const [notice, setNotice] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleCalibrationChange = useCallback(
    (next: PantographCalibration) => {
      setCalibration(next)
      writeCalibrationDraft(cameraId, next)
    },
    [cameraId],
  )

  const handleImport = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      event.target.value = ''

      if (!file) {
        return
      }

      const parsed = parseCalibration(await file.text())

      if (!parsed.ok) {
        setNotice(parsed.error)
        return
      }

      const next: PantographCalibration = {
        ...parsed.calibration,
        camera_id: cameraId,
      }

      setCalibration(next)
      writeCalibrationDraft(cameraId, next)
      setNotice('Calibration imported. Export it and place it on the AGX.')
    },
    [cameraId],
  )

  const handleReset = useCallback(() => {
    clearCalibrationDraft(cameraId)
    setCalibration(defaultCalibration(cameraId))
    setNotice('Calibration reset to the default draft.')
  }, [cameraId])

  const notConfigured =
    status.isError && status.error.kind === 'http' && status.error.status === 404

  if (status.isPending) {
    return (
      <PanelCard description={`Processed preview of ${label}`} title="Pantograph">
        <p className="text-sm text-muted-foreground">Reading the worker status...</p>
      </PanelCard>
    )
  }

  if (notConfigured) {
    return (
      <PanelCard description={`Processed preview of ${label}`} title="Pantograph">
        <EmptyState
          description="This camera has no pantograph worker configured on the AGX."
          title="NOT CONFIGURED"
        />
      </PanelCard>
    )
  }

  if (status.isError) {
    return (
      <PanelCard description={`Processed preview of ${label}`} title="Pantograph">
        <ErrorState
          description={status.error.message}
          title="The pantograph worker is unavailable"
        />
      </PanelCard>
    )
  }

  const streaming = status.data?.source_state === 'streaming'
  const calibrating = mode === 'calibrate'
  const problems = calibrationProblems(calibration)

  return (
    <PanelCard
      action={
        <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
          <Button
            className="min-h-8"
            size="sm"
            variant={calibrating ? 'ghost' : 'secondary'}
            onClick={() => setMode('preview')}
          >
            Preview
          </Button>
          <Button
            className="min-h-8"
            size="sm"
            variant={calibrating ? 'secondary' : 'ghost'}
            onClick={() => setMode('calibrate')}
          >
            Calibrate
          </Button>
        </div>
      }
      description={`Processed preview of ${label}`}
      title="Pantograph"
    >
      <div className="space-y-4">
        <PantographPreview
          active={streaming}
          cameraId={cameraId}
          label={label}
          revision={control.revision}
          onFrameSize={setFrameSize}
          overlay={
            calibrating && streaming ? (
              <CalibrationEditor
                calibration={calibration}
                frameHeight={frameSize.height}
                frameWidth={frameSize.width}
                onChange={handleCalibrationChange}
              />
            ) : null
          }
        />

        {calibrating ? (
          <CalibrationSummary
            calibration={calibration}
            frameHeight={frameSize.height}
            frameWidth={frameSize.width}
            problems={problems}
            streaming={streaming}
            onExport={() => downloadCalibration(calibration)}
            onImport={() => fileInputRef.current?.click()}
            onReset={handleReset}
          />
        ) : null}

        <PantographControl
          errorMessage={control.error?.message ?? null}
          isPending={control.isPending}
          label={label}
          status={status.data ?? null}
          onStart={() => control.start.mutate()}
          onStop={() => control.stop.mutate()}
        />

        <input
          ref={fileInputRef}
          accept="application/json,.json"
          className="hidden"
          type="file"
          onChange={handleImport}
        />

        {notice ? <p className="text-xs text-muted-foreground">{notice}</p> : null}
      </div>
    </PanelCard>
  )
}

type CalibrationSummaryProps = {
  calibration: PantographCalibration
  frameWidth: number
  frameHeight: number
  problems: string[]
  streaming: boolean
  onExport: () => void
  onImport: () => void
  onReset: () => void
}

/**
 * The numbers of the draft: the search area in normalized units and in
 * pixels, and the length of the work axis in millimetres.
 */
function CalibrationSummary({
  calibration,
  frameWidth,
  frameHeight,
  problems,
  streaming,
  onExport,
  onImport,
  onReset,
}: CalibrationSummaryProps) {
  const { roi, work_axis } = calibration

  return (
    <section className="space-y-3 rounded-lg border border-border p-3">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Calibration draft</h3>
        <div className="flex flex-wrap items-center gap-2">
          <Button className="min-h-8" size="sm" onClick={onExport}>
            Export JSON
          </Button>
          <Button className="min-h-8" size="sm" variant="outline" onClick={onImport}>
            Import JSON
          </Button>
          <Button className="min-h-8" size="sm" variant="ghost" onClick={onReset}>
            Reset
          </Button>
        </div>
      </header>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Search area</dt>
          <dd className="font-mono">
            {formatNormalized(roi.x)}, {formatNormalized(roi.y)} ·{' '}
            {formatNormalized(roi.width)} x {formatNormalized(roi.height)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Search area in pixels</dt>
          <dd className="font-mono">
            {Math.round(roi.width * frameWidth)} x {Math.round(roi.height * frameHeight)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Work axis</dt>
          <dd className="font-mono">
            ({formatNormalized(work_axis.start.x)}, {formatNormalized(work_axis.start.y)}) → (
            {formatNormalized(work_axis.end.x)}, {formatNormalized(work_axis.end.y)})
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Work axis length</dt>
          <dd className="font-mono">{formatMillimetres(work_axis.span_mm)}</dd>
        </div>
      </dl>

      {problems.length > 0 ? (
        <p className="text-xs text-destructive">{problems[0]}</p>
      ) : null}

      {!streaming ? (
        <p className="text-xs text-muted-foreground">
          Start the worker to draw the calibration over the real frame.
        </p>
      ) : null}

      <p className="text-xs text-muted-foreground">
        The draft stays in this browser. Export the JSON and place it as the
        calibration file of the camera in the worker configuration.
      </p>
    </section>
  )
}
