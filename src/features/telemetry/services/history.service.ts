import { z } from 'zod'

import {
  ImuHistoryItemSchema,
  VibrationHistoryItemSchema,
  type ImuHistoryItem,
  type VibrationHistoryItem,
} from '@/features/telemetry/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { fetchHistory } from '@/lib/history-client'

export async function getImuHistory(limit = 500): Promise<ImuHistoryItem[]> {
  const response = await fetchHistory('imu', { limit })

  return parseWithSchema(z.array(ImuHistoryItemSchema), response.items ?? [])
}

export async function getVibrationHistory(limit = 500): Promise<VibrationHistoryItem[]> {
  const response = await fetchHistory('vibration', { limit })

  return parseWithSchema(z.array(VibrationHistoryItemSchema), response.items ?? [])
}
