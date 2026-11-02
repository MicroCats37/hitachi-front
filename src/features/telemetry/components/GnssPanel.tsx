import { PanelCard } from '@/components'
import { useLatestTelemetry } from '@/features/telemetry/hooks'
import { toPositionSourceLabel, toTimestampSourceLabel } from '@/features/telemetry/utils'
import {
  formatAccuracy,
  formatAge,
  formatAltitude,
  formatHeading,
  formatLatitude,
  formatLongitude,
  formatSatellites,
  formatSpeed,
} from '@/shared/utils'

export function GnssPanel() {
  const { latestFrame } = useLatestTelemetry()
  const position = latestFrame?.position
  const quality = position?.quality
  const timestamp = latestFrame?.timestamp

  const hasFix = quality?.valid === true

  return (
    <PanelCard
      description="Position, accuracy and velocity from the active GNSS source."
      title="GNSS"
    >
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Latitude</dt>
        <dd className="min-w-0 tabular-nums">{formatLatitude(position?.lat)}</dd>
        <dt className="text-muted-foreground">Longitude</dt>
        <dd className="min-w-0 tabular-nums">{formatLongitude(position?.lon)}</dd>
        <dt className="text-muted-foreground">Altitude</dt>
        <dd className="min-w-0 tabular-nums">{formatAltitude(position?.alt_m)}</dd>
        <dt className="text-muted-foreground">Speed</dt>
        <dd className="min-w-0 tabular-nums">{formatSpeed(position?.speed_mps)}</dd>
        <dt className="text-muted-foreground">Heading</dt>
        <dd className="min-w-0 tabular-nums">{formatHeading(position?.heading_deg)}</dd>
        <dt className="text-muted-foreground">Fix</dt>
        <dd className="min-w-0">{quality?.fix_type_name ?? '—'}</dd>
        <dt className="text-muted-foreground">Satellites</dt>
        <dd className="min-w-0 tabular-nums">{formatSatellites(quality?.num_sv)}</dd>
        <dt className="text-muted-foreground">Horizontal accuracy</dt>
        <dd className="min-w-0 tabular-nums">{formatAccuracy(quality?.h_acc_m)}</dd>
        <dt className="text-muted-foreground">HDOP</dt>
        <dd className="min-w-0 tabular-nums">{quality?.hdop ?? '—'}</dd>
        <dt className="text-muted-foreground">Fix age</dt>
        <dd className="min-w-0 tabular-nums">{formatAge(quality?.age_s)}</dd>
        <dt className="text-muted-foreground">Source</dt>
        <dd className="min-w-0">{toPositionSourceLabel(position?.source)}</dd>
        <dt className="text-muted-foreground">Method</dt>
        <dd className="min-w-0">{position?.method ?? 'unavailable'}</dd>
        <dt className="text-muted-foreground">Timestamp source</dt>
        <dd className="min-w-0">{toTimestampSourceLabel(timestamp?.timestamp_source)}</dd>
      </dl>
      {hasFix ? null : (
        <p className="mt-3 text-xs text-amber-300">
          The receiver is online but has no valid fix. This is not a disconnection.
        </p>
      )}
    </PanelCard>
  )
}
