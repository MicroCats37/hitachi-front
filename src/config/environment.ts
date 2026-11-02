import { EnvSchema, type Env } from '@/shared/schemas'

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ConfigurationError'
  }
}

const parsedEnvironment = EnvSchema.safeParse({
  apiHost: import.meta.env.VITE_API_HOST ?? import.meta.env.VITE_AGX_HOST,
  apiPort: import.meta.env.VITE_API_PORT,
  mediamtxHost: import.meta.env.VITE_MEDIAMTX_HOST,
  mediamtxPort: import.meta.env.VITE_MEDIAMTX_PORT,
  mediaPaths: import.meta.env.VITE_MEDIA_PATHS,
  sensorWsUrl: import.meta.env.VITE_SENSOR_WS_URL,
  apiTimeoutMs: import.meta.env.VITE_API_TIMEOUT_MS,
  pollIntervalMs: import.meta.env.VITE_POLL_INTERVAL_MS,
  stunUrl: import.meta.env.VITE_STUN_URL,
  mapStyleUrl: import.meta.env.VITE_MAP_STYLE_URL,
  mapCenter: import.meta.env.VITE_MAP_CENTER,
  mapZoom: import.meta.env.VITE_MAP_ZOOM,
  mapPitch: import.meta.env.VITE_MAP_PITCH,
  apiProxy: import.meta.env.VITE_API_PROXY,
})

if (!parsedEnvironment.success) {
  const details = parsedEnvironment.error.issues.map((issue) => issue.message).join(', ')
  throw new ConfigurationError(`Invalid frontend configuration: ${details}`)
}

export const env: Readonly<Env> = Object.freeze(parsedEnvironment.data)

export function apiUrl(path: string): string {
  return `${env.apiBaseUrl}${path}`
}

export function whepUrl(path: string): string {
  return `${env.mediamtxBaseUrl}/${path}/whep`
}

export function sensorWsUrl(): string {
  return env.sensorWsUrl ?? `${env.wsBaseUrl}/ws/sensors`
}
