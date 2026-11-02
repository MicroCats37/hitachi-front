import type { PlaybackRate, TimelineMode } from '@/features/timeline/domain/types'
import { Button } from '@/components/ui/button'

type TimelineControlsProps = {
  isPlaying: boolean
  rate: PlaybackRate
  mode: TimelineMode
  canGoLive: boolean
  onTogglePlay: () => void
  onRewind: () => void
  onStep: (seconds: number) => void
  onRate: (rate: PlaybackRate) => void
  onMode: (mode: TimelineMode) => void
  onGoLive: () => void
}

const RATES: PlaybackRate[] = [0.5, 1, 2, 4]

export function TimelineControls({
  isPlaying,
  rate,
  mode,
  canGoLive,
  onTogglePlay,
  onRewind,
  onStep,
  onRate,
  onMode,
  onGoLive,
}: TimelineControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        aria-label="Rewind to the beginning"
        className="min-h-11"
        onClick={onRewind}
        size="sm"
        type="button"
        variant="outline"
      >
        ⏮
      </Button>
      <Button className="min-h-11" onClick={() => onStep(-10)} size="sm" type="button" variant="outline">
        −10 s
      </Button>
      <Button className="min-h-11" onClick={onTogglePlay} size="sm" type="button">
        {isPlaying ? '⏸' : '▶'}
      </Button>
      <Button className="min-h-11" onClick={() => onStep(10)} size="sm" type="button" variant="outline">
        +10 s
      </Button>

      <div className="ml-2 flex items-center gap-1" role="group" aria-label="Playback speed">
        {RATES.map((option) => (
          <Button
            key={option}
            aria-pressed={rate === option}
            className="min-h-11"
            onClick={() => onRate(option)}
            size="sm"
            type="button"
            variant={rate === option ? 'default' : 'ghost'}
          >
            {option}×
          </Button>
        ))}
      </div>

      <div className="ml-2 flex items-center gap-1" role="group" aria-label="Timeline mode">
        <Button
          aria-pressed={mode === 'live'}
          className="min-h-11"
          disabled={!canGoLive}
          onClick={onGoLive}
          size="sm"
          type="button"
          variant={mode === 'live' ? 'default' : 'ghost'}
        >
          En vivo
        </Button>
        <Button
          aria-pressed={mode === 'history'}
          className="min-h-11"
          onClick={() => onMode('history')}
          size="sm"
          type="button"
          variant={mode === 'history' ? 'default' : 'ghost'}
        >
          Historial
        </Button>
      </div>
    </div>
  )
}
