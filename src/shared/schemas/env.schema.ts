import { z } from 'zod'

const optionalUrl = z.string().url().optional()

const booleanFlag = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
  .transform((value) => value === true || value === 'true' || value === '1')
  .default(false)

export const EnvSchema = z
  .object({
    apiHost: z.string().trim().min(1, 'VITE_API_HOST is required'),
    apiPort: z.coerce.number().int().min(1).max(65535).default(8000),
    mediamtxHost: z.string().trim().min(1).optional(),
    mediamtxPort: z.coerce.number().int().min(1).max(65535).default(8889),
    mediaPaths: z
      .string()
      .default('gopro_cam1,gopro_cam2')
      .transform((value) => value.split(',').map((path) => path.trim()).filter(Boolean)),
    sensorWsUrl: optionalUrl,
    apiTimeoutMs: z.coerce.number().int().positive().default(10_000),
    pollIntervalMs: z.coerce.number().int().positive().default(5_000),
    stunUrl: optionalUrl,
    mapStyleUrl: z
      .string()
      .trim()
      .min(1)
      .default('https://tiles.openfreemap.org/styles/dark'),
    mapCenter: z
      .string()
      .default('-76.9933,-12.0898')
      .transform((value) => value.split(',').map(Number) as [number, number]),
    mapZoom: z.coerce.number().min(1).max(22).default(15.5),
    mapPitch: z.coerce.number().min(0).max(85).default(55),
    apiProxy: booleanFlag,
  })
  .transform((value) => {
    const apiOrigin = toOrigin(value.apiHost, value.apiPort)
    const mediamtxOrigin = value.mediamtxHost
      ? toOrigin(value.mediamtxHost, value.mediamtxPort)
      : toOrigin(value.apiHost, value.mediamtxPort, true)

    return {
      ...value,
      // With the proxy on, the browser only talks to its own origin, so the
      // AGX Core never needs CORS headers and nothing is exposed to the web.
      apiBaseUrl: value.apiProxy ? '' : apiOrigin,
      wsBaseUrl: value.apiProxy ? '' : apiOrigin.replace(/^http/, 'ws'),
      mediamtxBaseUrl: value.apiProxy ? '/mediamtx' : mediamtxOrigin,
    }
  })

function toOrigin(host: string, port: number, forcePort = false): string {
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(host) ? host : `http://${host}`
  const url = new URL(candidate)

  if (forcePort || !url.port) {
    url.port = String(port)
  }

  return url.origin
}

export type Env = z.infer<typeof EnvSchema>
