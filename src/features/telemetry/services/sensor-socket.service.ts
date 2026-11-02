import { sensorWsUrl } from '@/config/environment'

export function resolveSensorSocketUrl(): string | null {
  return sensorWsUrl()
}
