import { z } from 'zod'

import {
  CameraBatteryBarsSchema,
  CameraBatteryTimestampSchema,
} from './camera-descriptor.schema'

/**
 * Tolerant: the battery endpoint mirrors the battery block embedded in the
 * camera descriptor, so both share the same shape.
 *
 * Source: GET http://100.105.57.2:8000/api/v1/cameras/{camera_id}/battery
 */
export const CameraBatteryResponseSchema = z.object({
  camera_id: z.string().optional(),
  serial: z.string().nullable().optional(),
  connected: z.boolean().optional(),
  ip: z.string().nullable().optional(),
  battery_present: z.boolean().optional(),
  battery_percent: z.number().nullable().optional(),
  battery_bars: CameraBatteryBarsSchema.nullable().optional(),
  charging: z.boolean().optional(),
  overheating: z.boolean().optional(),
  recording: z.boolean().optional(),
  ready: z.boolean().optional(),
  usb_connected: z.boolean().optional(),
  status: z.string().nullable().optional(),
  timestamp: CameraBatteryTimestampSchema.nullable().optional(),
})

export type CameraBatteryResponse = z.infer<typeof CameraBatteryResponseSchema>
