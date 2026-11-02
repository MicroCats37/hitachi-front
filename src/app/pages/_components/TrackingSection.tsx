import { useCallback, useMemo, useState } from 'react'

import { RouteMapPanel } from '@/features/map/components'
import type { TrailPoint } from '@/features/map/types'
import type { TrainAttitude } from '@/features/map/layers/train-layer'
import { useLatestTelemetry } from '@/features/telemetry/hooks'
import { computeAttitude } from '@/features/telemetry/utils'
import { usePlayback, useTimeline } from '@/features/timeline/hooks'
import { seekSample } from '@/features/timeline/engine/timeline'
import { TimelinePanel } from '@/features/timeline/components'
import type { TrainPose } from '@/shared/types'

/**
 * Composition root of the tracking surfaces. The playback state lives here so
 * the map and the timeline controls always read the same instant.
 */
export function TrackingSection() {
  const [follow, setFollow] = useState(false)
  const timeline = useTimeline()
  const playback = usePlayback(timeline.samples)
  const { latestFrame } = useLatestTelemetry()

  const trail = useMemo<TrailPoint[]>(
    () =>
      timeline.samples
        .filter((sample) => sample.lat !== null && sample.lon !== null)
        .map((sample) => ({
          utcNs: sample.utcNs,
          lat: sample.lat as number,
          lon: sample.lon as number,
          accuracyM: sample.accuracyM,
          speedMps: sample.speedMps,
          headingDeg: sample.bearingDeg,
          satellites: sample.satellites,
          source: sample.source,
          valid: true,
        })),
    [timeline.samples],
  )

  const getPose = useCallback((): TrainPose | null => {
    const utcNs = playback.getCurrentNs()

    if (utcNs === null) {
      return null
    }

    const { sample } = seekSample(timeline.samples, utcNs)

    if (!sample || sample.lat === null || sample.lon === null) {
      return null
    }

    return { lat: sample.lat, lon: sample.lon, bearingDeg: sample.bearingDeg }
  }, [playback, timeline.samples])

  const getAttitude = useCallback((): TrainAttitude | null => {
    const accel = latestFrame?.icm20948?.accel_mps2 ?? null

    if (!accel) {
      return null
    }

    const attitude = computeAttitude(accel, latestFrame?.position?.heading_deg ?? null)

    return { rollDeg: attitude.rollDeg, pitchDeg: attitude.pitchDeg }
  }, [latestFrame])

  return (
    <>
      <RouteMapPanel
        errorMessage={null}
        follow={follow}
        getAttitude={getAttitude}
        getPose={getPose}
        isLoading={timeline.isLoading}
        onFollowChange={setFollow}
        trail={trail}
      />
      <TimelinePanel playback={playback} timeline={timeline} />
    </>
  )
}
