import { EnvSchema, type Env } from '@/shared/schemas'

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ConfigurationError'
  }
}

/**
 * An environment variable that is set but empty is the same as one that is
 * not set.
 *
 * The deployment leaves the optional overrides blank, and the schema owns
 * the defaults. Without this, an empty value would reach the schema as an
 * empty string and fail its own validation.
 */
function optionalEnv(value: string | undefined): string | undefined {
  const trimmed = value?.trim()

  return trimmed ? trimmed : undefined
}

const parsedEnvironment = EnvSchema.safeParse({
  apiHost: optionalEnv(
    import.meta.env.VITE_API_HOST ?? import.meta.env.VITE_AGX_HOST,
  ),
  apiPort: optionalEnv(import.meta.env.VITE_API_PORT),
  mediamtxHost: optionalEnv(import.meta.env.VITE_MEDIAMTX_HOST),
  mediamtxPort: optionalEnv(import.meta.env.VITE_MEDIAMTX_PORT),
  mediaPaths: optionalEnv(import.meta.env.VITE_MEDIA_PATHS),
  sensorWsUrl: optionalEnv(import.meta.env.VITE_SENSOR_WS_URL),
  apiTimeoutMs: optionalEnv(import.meta.env.VITE_API_TIMEOUT_MS),
  healthTimeoutMs: optionalEnv(import.meta.env.VITE_HEALTH_TIMEOUT_MS),
  mediaListTimeoutMs: optionalEnv(import.meta.env.VITE_MEDIA_LIST_TIMEOUT_MS),
  mediaTransferTimeoutMs: optionalEnv(import.meta.env.VITE_MEDIA_TRANSFER_TIMEOUT_MS),
  cameraCommandTimeoutMs: optionalEnv(import.meta.env.VITE_CAMERA_COMMAND_TIMEOUT_MS),
  historyTimeoutMs: optionalEnv(import.meta.env.VITE_HISTORY_TIMEOUT_MS),
  pollIntervalMs: optionalEnv(import.meta.env.VITE_POLL_INTERVAL_MS),
  stunUrl: optionalEnv(import.meta.env.VITE_STUN_URL),
  mapStyleUrl: optionalEnv(import.meta.env.VITE_MAP_STYLE_URL),
  mapCenter: optionalEnv(import.meta.env.VITE_MAP_CENTER),
  mapZoom: optionalEnv(import.meta.env.VITE_MAP_ZOOM),
  mapPitch: optionalEnv(import.meta.env.VITE_MAP_PITCH),
  apiProxy: optionalEnv(import.meta.env.VITE_API_PROXY),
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
  if (env.sensorWsUrl) {
    return env.sensorWsUrl
  }

  if (env.wsBaseUrl) {
    return `${env.wsBaseUrl}/ws/sensors`
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'

  return `${protocol}//${window.location.host}/ws/sensors`
}
