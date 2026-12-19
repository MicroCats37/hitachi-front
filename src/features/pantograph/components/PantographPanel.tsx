import { useCallback, useEffect, useState } from 'react'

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
import type { PantographCalibration } from '@/features/pantograph/schemas'
import { Button } from '@/components/ui/button'
import { ErrorState, EmptyState, PanelCard } from '@/components'

import { CalibrationEditor } from './CalibrationEditor'
import { PantographControl } from './PantographControl'
import { PantographModeToggle } from './PantographModeToggle'
import type { PantographMode } from './PantographModeToggle'
import { PantographPreview } from './PantographPreview'

type PantographPanelProps = {
  cameraId: string
  label: string
}

/** The frame size assumed while the worker is not streaming yet. */
const ASSUMED_FRAME = { width: 1280, height: 720 }

/**
 * The pantograph panel of one camera: the processed preview and the
 * controls of the worker that produces it.
 *
 * The calibration mode draws the search area and the work axis over the
 * processed frame. Saving it PUTs the ROI + axis to the AGX Core, which
 * stores it and hands it to the worker on the next start.
 */
export function PantographPanel({ cameraId, label }: PantographPanelProps) {
  const status = usePantographStatus(cameraId)
  const control = usePantographControl(cameraId)
  const serverCalibration = usePantographCalibration(cameraId)
  const save = useSaveCalibration()

  const [mode, setMode] = useState<PantographMode>('preview')
  const [calibration, setCalibration] = useState<PantographCalibration>(() =>
    defaultCalibration(cameraId),
  )
  const [dirty, setDirty] = useState(false)
  const [frameSize, setFrameSize] = useState(ASSUMED_FRAME)
  const [notice, setNotice] = useState<string | null>(null)

  // Adopt the saved calibration once it is known, unless the operator is
  // already editing a draft.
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

  const handleReset = useCallback(() => {
    setCalibration(defaultCalibration(cameraId))
    setDirty(true)
    setNotice('Calibration reset to the default.')
  }, [cameraId])

  const notConfigured =
    status.isError && status.error.kind === 'http' && status.error.status === 404

  const sourceState = status.data?.source_state ?? 'stopped'
  const calibrating = mode === 'calibrate'
  const problems = calibrationProblems(calibration)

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

  return (
    <PanelCard
      action={<PantographModeToggle mode={mode} onModeChange={setMode} />}
      description={`Processed preview of ${label}`}
      title="Pantograph"
    >
      <div className="space-y-4">
        <PantographPreview
          calibrating={calibrating}
          cameraId={cameraId}
          label={label}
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

        {calibrating ? (
          <CalibrationSummary
            calibration={calibration}
            frameHeight={frameSize.height}
            frameWidth={frameSize.width}
            problems={problems}
            saveError={save.error?.message ?? null}
            saving={save.isPending}
            onReset={handleReset}
            onSave={handleSave}
          />
        ) : null}

        <PantographControl
          errorMessage={control.error?.message ?? null}
          isPending={control.isPending}
          label={label}
          status={status.data ?? null}
          onStart={() => control.start.mutate({})}
          onStop={() => control.stop.mutate()}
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
  saving: boolean
  saveError: string | null
  onSave: () => void
  onReset: () => void
}

/**
 * The numbers of the draft: the search area in normalized units and in
 * pixels, and the length of the work axis in millimetres. Saving sends the
 * calibration to the AGX so the worker applies it on the next start.
 */
function CalibrationSummary({
  calibration,
  frameWidth,
  frameHeight,
  problems,
  saving,
  saveError,
  onSave,
  onReset,
}: CalibrationSummaryProps) {
  const { roi, work_axis } = calibration

  return (
    <section className="space-y-3 rounded-lg border border-border p-3">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Calibration</h3>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            className="min-h-8"
            disabled={saving || problems.length > 0}
            size="sm"
            onClick={onSave}
          >
            {saving ? 'Saving...' : 'Save to AGX'}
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

      {saveError ? <p className="text-xs text-destructive">{saveError}</p> : null}

      <p className="text-xs text-muted-foreground">
        Saving stores the calibration on the AGX. The worker applies it the next
        time it starts.
      </p>
    </section>
  )
}
