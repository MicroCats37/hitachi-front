import { apiUrl, env } from '@/config/environment'
import {
  HealthResponseSchema,
  SensorsHealthResponseSchema,
  StorageStatusResponseSchema,
} from '@/features/status/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

/**
 * The health endpoints are proxied by the AGX to the edge gateway and to the
 * sensor node. While the gateway is busy with a camera they stall for many
 * seconds, and a stalled poll holds one of the few connections the browser
 * allows per origin - so they carry a short timeout of their own and fail
 * fast into the DEGRADED state.
 */
export async function getHealth() {
  const response = await httpClient.get<unknown>(apiUrl('/health'), {
    timeout: env.healthTimeoutMs,
  })

  return parseWithSchema(HealthResponseSchema, response.data)
}

export async function getSensorsHealth() {
  const response = await httpClient.get<unknown>(apiUrl('/api/v1/sensors/health'), {
    timeout: env.healthTimeoutMs,
  })

  return parseWithSchema(SensorsHealthResponseSchema, response.data)
}

export async function getStorageStatus() {
  const response = await httpClient.get<unknown>(apiUrl('/api/v1/storage/status'))

  return parseWithSchema(StorageStatusResponseSchema, response.data)
}
