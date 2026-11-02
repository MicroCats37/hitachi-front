import type {
  TelemetrySource,
  TimelineSample,
} from '@/features/timeline/domain/types'
import type { TelemetryFrame } from '@/features/telemetry/schemas'
import type { GnssHistoryItem } from '@/shared/schemas'

export function toTelemetrySource(source: string | null | undefined): TelemetrySource {
  switch (source) {
    case 'zed_f9r':
      return 'gps'
    case 'neo_m8p_backup':
      return 'backup_gps'
    default:
      return 'unavailable'
  }
}

/** Maps a live telemetry frame onto the timeline sample shape. */
export function fromFrame(frame: TelemetryFrame): TimelineSample {
  const position = frame.position

  return {
    utcNs: frame.timestamp?.utc_ns ?? frame.utc_ns ?? '',
    utcIso: frame.timestamp?.utc_iso ?? null,
    lat: position?.lat ?? null,
    lon: position?.lon ?? null,
    altM: position?.alt_m ?? null,
    speedMps: position?.speed_mps ?? null,
    bearingDeg: position?.heading_deg ?? null,
    accuracyM: position?.quality?.h_acc_m ?? null,
    satellites: position?.quality?.num_sv ?? null,
    source: toTelemetrySource(position?.source),
    deliveryMode: frame.delivery_mode ?? null,
  }
}

/** Maps a recorded history item onto the timeline sample shape. */
export function fromHistoryItem(item: GnssHistoryItem): TimelineSample {
  const fields = item.fields

  return {
    utcNs: item.source_utc_ns,
    utcIso: null,
    lat: fields.lat ?? null,
    lon: fields.lon ?? null,
    altM: fields.alt_m ?? null,
    speedMps: fields.speed_mps ?? null,
    bearingDeg: fields.heading_deg ?? null,
    accuracyM: fields.h_acc_m ?? null,
    satellites: fields.num_sv ?? null,
    source: toTelemetrySource(item.tags?.source),
    deliveryMode: 'replay',
  }
}
