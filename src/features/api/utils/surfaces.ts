import type { OpenApiDocument } from '@/features/api/schemas'
import type { ApiEndpoint, ApiSurface } from '@/features/api/types'

const METHODS = ['get', 'post', 'put', 'delete', 'patch'] as const

/**
 * The surfaces of the AGX, in the order an operator reads them.
 *
 * The grouping is by **resource**, not by the flat list of the document, so
 * the explorer reads like the system does.
 */
const SURFACES: { id: string; label: string; description: string; match: (path: string) => boolean }[] = [
  {
    id: 'cameras',
    label: 'Cameras',
    description: 'The GoPro cameras: state, commands, video profiles and the media on their cards.',
    match: (path) => path.includes('/cameras'),
  },
  {
    id: 'videos',
    label: 'Videos',
    description: 'The clips the AGX has catalogued and the frames inside them.',
    match: (path) => path.includes('/videos') || path.includes('/storage/media'),
  },
  {
    id: 'sessions',
    label: 'Sessions',
    description: 'The recording sessions, their timeline and their summary.',
    match: (path) => path.includes('/sessions'),
  },
  {
    id: 'events',
    label: 'Events',
    description: 'The detected events and the fusion context around an instant.',
    match: (path) => path.includes('/events') || path.includes('/fusion'),
  },
  {
    id: 'media',
    label: 'Media telemetry',
    description: 'The telemetry extracted from a clip: status, alignment and per-frame data.',
    match: (path) => path.includes('/media/'),
  },
  {
    id: 'history',
    label: 'Recorded series',
    description: 'The raw series recorded in InfluxDB.',
    match: (path) => path.includes('/history'),
  },
  {
    id: 'sensors',
    label: 'Sensors',
    description: 'The health of the sensor node and the sensors themselves.',
    match: (path) => path.includes('/sensors'),
  },
  {
    id: 'system',
    label: 'System',
    description: 'The health of the AGX and the storage of the system.',
    match: (path) => path.includes('/health') || path.includes('/storage/status'),
  },
]

export function readEndpoints(document: OpenApiDocument | null): ApiEndpoint[] {
  const endpoints: ApiEndpoint[] = []

  for (const [path, operations] of Object.entries(document?.paths ?? {})) {
    for (const method of METHODS) {
      const operation = operations[method]

      if (!operation) {
        continue
      }

      endpoints.push({
        method: method.toUpperCase(),
        path,
        operation,
        parameters: operation.parameters ?? [],
      })
    }
  }

  return endpoints.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method))
}

export function groupEndpoints(endpoints: ApiEndpoint[]): ApiSurface[] {
  const surfaces: ApiSurface[] = []

  for (const surface of SURFACES) {
    const matched = endpoints.filter((endpoint) => surface.match(endpoint.path))

    if (matched.length > 0) {
      surfaces.push({ ...surface, endpoints: matched })
    }
  }

  // Anything the grouping does not know about still has to be reachable.
  const known = new Set(surfaces.flatMap((surface) => surface.endpoints.map((e) => `${e.method} ${e.path}`)))
  const rest = endpoints.filter((endpoint) => !known.has(`${endpoint.method} ${endpoint.path}`))

  if (rest.length > 0) {
    surfaces.push({
      id: 'other',
      label: 'Other',
      description: 'Endpoints the console does not group yet.',
      endpoints: rest,
    })
  }

  return surfaces
}

/**
 * The placeholders of a path, with the values the operator gave. A path
 * parameter with no value cannot be called.
 */
export function pathPlaceholders(path: string): string[] {
  return [...path.matchAll(/\{([^}]+)\}/g)].map((match) => match[1])
}

export function resolvePath(path: string, values: Record<string, string>): string {
  return path.replace(/\{([^}]+)\}/g, (_match, name: string) =>
    encodeURIComponent(values[name] ?? ''),
  )
}

export function isCallable(endpoint: ApiEndpoint, values: Record<string, string>): boolean {
  return pathPlaceholders(endpoint.path).every((name) => (values[name] ?? '').trim().length > 0)
}
