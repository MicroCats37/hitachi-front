import { useMemo } from 'react'

import { useLatestTelemetry } from '@/features/telemetry/hooks'
import { useHistoryItems } from '@/lib/history-queries'
import { parseGnssItems } from '@/shared/utils'

import type { TimelineSample } from '../domain/types'
import { dedupeSamples } from '../engine/timeline'
import { buildSimulatedSamples } from '../services/simulation.service'
import { fromFrame, fromHistoryItem } from '../utils/samples'

export type UseTimelineResult = {
  samples: TimelineSample[]
  firstNs: string | null
  lastNs: string | null
  isLoading: boolean
  isSimulated: boolean
  errorMessage: string | null
}

/**
 * Merges the recorded GNSS series with the live ring buffer into one
 * chronological timeline. The live buffer is read through the latest frame so
 * the memo recomputes whenever a frame arrives.
 *
 * When the device is unreachable the timeline falls back to a simulated series
 * so the map, the train and the playback stay usable. Simulated data is
 * always flagged, never presented as a measurement.
 */
export function useTimeline(limit = 500): UseTimelineResult {
  const { latestFrame, historyRef } = useLatestTelemetry()
  const recorded = useHistoryItems('gnss', { limit })

  const simulated = useMemo(() => buildSimulatedSamples(), [])

  const measured = useMemo<TimelineSample[]>(() => {
    const live = (historyRef.current ?? []).map(fromFrame)
    const past = parseGnssItems(recorded.data ?? []).map(fromHistoryItem)

    return dedupeSamples([...past, ...live]).filter((sample) => sample.utcNs !== '')
  }, [historyRef, latestFrame, recorded.data])

  const isSimulated = measured.length === 0

  const samples = isSimulated ? simulated : measured

  return useMemo(
    () => ({
      samples,
      firstNs: samples[0]?.utcNs ?? null,
      lastNs: samples[samples.length - 1]?.utcNs ?? null,
      isLoading: recorded.isPending,
      isSimulated,
      errorMessage:
        recorded.isError && !isSimulated
          ? 'The recorded route could not be loaded'
          : null,
    }),
    [samples, recorded.isPending, recorded.isError, isSimulated],
  )
}
