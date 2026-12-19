import { Button } from '@/components/ui/button'

/** The two ways of looking at the processed frame of a camera. */
export type PantographMode = 'preview' | 'calibrate'

type PantographModeToggleProps = {
  mode: PantographMode
  onModeChange: (mode: PantographMode) => void
}

/**
 * The switch between the plain preview and the calibration mode.
 *
 * The calibration overlay only exists in the calibration mode: it is drawn
 * over the frame and swallows every pointer event of the picture, so the
 * operator could not read the frame while it is there.
 */
export function PantographModeToggle({
  mode,
  onModeChange,
}: PantographModeToggleProps) {
  const calibrating = mode === 'calibrate'

  return (
    <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
      <Button
        className="min-h-8"
        size="sm"
        variant={calibrating ? 'ghost' : 'secondary'}
        onClick={() => onModeChange('preview')}
      >
        Preview
      </Button>
      <Button
        className="min-h-8"
        size="sm"
        variant={calibrating ? 'secondary' : 'ghost'}
        onClick={() => onModeChange('calibrate')}
      >
        Calibrate
      </Button>
    </div>
  )
}
