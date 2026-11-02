import { apiUrl } from '@/config/environment'
import {
  HealthResponseSchema,
  SensorsHealthResponseSchema,
  StorageStatusResponseSchema,
} from '@/features/status/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

export async function getHealth() {
  const response = await httpClient.get<unknown>(apiUrl('/health'))

  return parseWithSchema(HealthResponseSchema, response.data)
}

export async function getSensorsHealth() {
  const response = await httpClient.get<unknown>(apiUrl('/api/v1/sensors/health'))

  return parseWithSchema(SensorsHealthResponseSchema, response.data)
}

export async function getStorageStatus() {
  const response = await httpClient.get<unknown>(apiUrl('/api/v1/storage/status'))

  return parseWithSchema(StorageStatusResponseSchema, response.data)
}
