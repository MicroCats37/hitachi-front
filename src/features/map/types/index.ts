export type TrailPoint = {
  utcNs: string
  lat: number
  lon: number
  accuracyM: number | null
  speedMps: number | null
  headingDeg: number | null
  satellites: number | null
  source: string | null
  valid: boolean
}
