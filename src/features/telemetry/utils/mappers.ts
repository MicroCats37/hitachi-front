export type PositionSourceLabel = 'ZED-F9R' | 'NEO-M8P (backup)' | 'unavailable'

export function toPositionSourceLabel(source: string | null | undefined): PositionSourceLabel {
  switch (source) {
    case 'zed_f9r':
      return 'ZED-F9R'
    case 'neo_m8p_backup':
      return 'NEO-M8P (backup)'
    default:
      return 'unavailable'
  }
}

export function toTimestampSourceLabel(source: string | null | undefined): string {
  switch (source) {
    case 'zed_gnss':
      return 'ZED-F9R GNSS'
    case 'neo_gnss':
      return 'NEO-M8P GNSS'
    case 'agx_synced_system':
      return 'System clock (chrony synced)'
    case 'system_holdover':
      return 'System clock (holdover)'
    case 'gnss':
      return 'GNSS (legacy)'
    case 'system':
      return 'System clock (legacy)'
    default:
      return 'unknown'
  }
}
