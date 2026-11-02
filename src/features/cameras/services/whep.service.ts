import { env, whepUrl } from '@/config/environment'

export function buildWhepUrl(path: string): string {
  return whepUrl(path)
}

export function resolveIceServers(): RTCIceServer[] {
  return env.stunUrl ? [{ urls: env.stunUrl }] : []
}
