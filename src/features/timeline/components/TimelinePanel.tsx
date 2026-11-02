import { useMemo } from 'react'

import { ErrorState, PanelCard } from '@/components'
import { distanceTravelledMeters } from '@/features/timeline/engine/timeline'
import type { UsePlaybackResult } from '@/features/timeline/hooks/usePlayback'
import type { UseTimelineResult } from '@/features/timeline/hooks/useTimeline'
import { formatSpeed } from '@/shared/utils'

import { TimelineControls } from './TimelineControls'
import { TimelineSlider } from './TimelineSlider'

const SOURCE_LABELS: Record<string, string> = {
  gps: 'GPS',
  backup_gps: 'GPS (backup)',
  unavailable: 'no position',
  simulated: 'SIMULATED',
}

type TimelinePanelProps = {
  timeline: UseTimelineResult
  playback: UsePlaybackResult
}

export function TimelinePanel({ timeline, playback }: TimelinePanelProps) {
  const { samples, isLoading, errorMessage, isSimulated } = timeline

  const distance = useMemo(
    () => distanceTravelledMeters(samples, playback.state.currentNs),
    [samples, playback.state.currentNs],
  )

  const sample = playback.currentSample
  const sourceLabel = sample ? (SOURCE_LABELS[sample.source] ?? sample.source) : '—'

  return (
    <PanelCard
      action={
        isSimulated ? (
          <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
            SIMULADO
          </span>
        ) : null
      }
      description="Replay the recorded route and follow the live position."
      title="Timeline"
    >
      {errorMessage ? (
        <ErrorState description={errorMessage} title="Timeline unavailable" />
      ) : (
        <>
          <TimelineSlider
            disabled={samples.length < 2}
            maxMs={playback.maxMs}
            minMs={playback.minMs}
            onChange={playback.seekMs}
            valueMs={playback.currentMs}
          />

          <div className="mt-2">
            <TimelineControls
              canGoLive={samples.length > 0}
              isPlaying={playback.state.isPlaying}
              mode={playback.state.mode}
              onGoLive={playback.goLive}
              onMode={playback.setMode}
              onRate={playback.setPlaybackRate}
              onRewind={playback.rewind}
              onStep={playback.stepBySeconds}
              onTogglePlay={playback.togglePlay}
              rate={playback.state.playbackRate}
            />
          </div>

          <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Distance</dt>
            <dd className="tabular-nums">{(distance / 1000).toFixed(3)} km</dd>
            <dt className="text-muted-foreground">Speed</dt>
            <dd className="tabular-nums">{formatSpeed(sample?.speedMps ?? null)}</dd>
            <dt className="text-muted-foreground">Source</dt>
            <dd>{sourceLabel}</dd>
            <dt className="text-muted-foreground">Samples</dt>
            <dd className="tabular-nums">{samples.length}</dd>
          </dl>

          {playback.inGap ? (
            <p className="mt-3 text-xs text-amber-300">
              Sin dato: the gap is longer than the continuity threshold, so no position is
              interpolated.
            </p>
          ) : null}

          {isLoading ? (
            <p className="mt-3 text-xs text-muted-foreground">Loading the recorded route…</p>
          ) : null}
        </>
      )}
    </PanelCard>
  )
}
