const MISSING = '—'

export function formatLatitude(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : value.toFixed(6)
}

export function formatLongitude(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : value.toFixed(6)
}

export function formatAltitude(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(1)} m`
}

export function formatSpeed(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(2)} m/s`
}

export function formatHeading(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(1)}°`
}

export function formatSatellites(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value} SV`
}

export function formatAccuracy(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(1)} m`
}

export function formatAcceleration(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(2)} m/s²`
}

export function formatAngularRate(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(2)} rad/s`
}

export function formatDegreesPerSecond(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(2)} °/s`
}

export function formatTemperature(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(1)} °C`
}

export function formatAge(value: number | null | undefined): string {
  return value === null || value === undefined ? MISSING : `${value.toFixed(2)} s`
}
