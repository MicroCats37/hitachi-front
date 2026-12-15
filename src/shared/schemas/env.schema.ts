import { z } from 'zod'

const optionalUrl = z.string().url().optional()

/**
 * The same-origin flag.
 *
 * It is on by default: the bundle talks to its own origin and never
 * resolves an AGX address, so there is nothing to expose to the web and
 * no CORS to configure. The Vite dev proxy and the Nginx deployment
 * honour the same contract.
 */
const sameOriginFlag = z
  .union([z.boolean(), z.enum(['true', 'false', '1', '0'])])
  .transform((value) => value === true || value === 'true' || value === '1')
  .default(true)

export const EnvSchema = z
  .object({
    // The AGX Core origin. It is only needed when the same-origin proxy
    // is disabled: with the proxy on, the browser never resolves it and
    // the address never reaches the bundle.
    apiHost: z.string().trim().min(1).optional(),
    apiPort: z.coerce.number().int().min(1).max(65535).default(8000),
    mediamtxHost: z.string().trim().min(1).optional(),
    mediamtxPort: z.coerce.number().int().min(1).max(65535).default(8889),
    mediaPaths: z
      .string()
      .default('gopro_cam1,gopro_cam2')
      .transform((value) => value.split(',').map((path) => path.trim()).filter(Boolean)),
    sensorWsUrl: optionalUrl,
    apiTimeoutMs: z.coerce.number().int().positive().default(10_000),
    // The health endpoints are proxied to the edge gateway and to the sensor
    // node. While the gateway is busy with a camera they stall for many
    // seconds, and a stalled poll holds a browser connection.
    healthTimeoutMs: z.coerce.number().int().positive().default(6_000),
    // The GoPro media API answers in 15-30 s while it walks the card, and a
    // transfer streams a whole file through the NX.
    mediaListTimeoutMs: z.coerce.number().int().positive().default(90_000),
    mediaTransferTimeoutMs: z.coerce.number().int().positive().default(900_000),
    // Every camera command writes to the GoPro over USB, which takes more
    // seconds than the regular API budget.
    cameraCommandTimeoutMs: z.coerce.number().int().positive().default(45_000),
    // The recorded series is read from InfluxDB, where a wide scan takes
    // several seconds.
    historyTimeoutMs: z.coerce.number().int().positive().default(30_000),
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
    apiProxy: sameOriginFlag,
  })
  .refine((value) => value.apiProxy || Boolean(value.apiHost), {
    message:
      'VITE_API_HOST is required when the same-origin proxy is disabled (VITE_API_PROXY=false)',
    path: ['apiHost'],
  })
  .transform((value) => {
    const apiOrigin = value.apiHost ? toOrigin(value.apiHost, value.apiPort) : ''
    const mediamtxOrigin = value.mediamtxHost
      ? toOrigin(value.mediamtxHost, value.mediamtxPort)
      : value.apiHost
        ? toOrigin(value.apiHost, value.mediamtxPort, true)
        : ''

    return {
      ...value,
      // With the proxy on, the browser only talks to its own origin, so the
      // AGX Core never needs CORS headers and nothing is exposed to the web.
      apiBaseUrl: value.apiProxy ? '' : apiOrigin,
      wsBaseUrl: value.apiProxy ? '' : apiOrigin.replace(/^http/, 'ws'),
      // MediaMTX keeps its own paths under a prefix so the WHEP routes never
      // collide with the application routes.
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
