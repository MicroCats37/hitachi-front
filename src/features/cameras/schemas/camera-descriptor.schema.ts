import { z } from 'zod'

/**
 * Tolerant: the descriptor carries more fields than the UI consumes, and a
 * reserved camera (cam3) reports nulls for everything it does not have yet.
 *
 * Source: GET http://100.105.57.2:8000/api/v1/cameras
 */
export const CameraStreamDescriptorSchema = z.object({
  udp_port: z.number().nullable().optional(),
  local_ip: z.string().nullable().optional(),
  mediamtx_path: z.string().nullable().optional(),
  rtsp_publish: z.string().nullable().optional(),
  mediamtx_api: z.string().nullable().optional(),
  webrtc_path: z.string().nullable().optional(),
  whep_path: z.string().nullable().optional(),
})

export const CameraBatteryBarsSchema = z.object({
  name: z.string().nullable().optional(),
  value: z.number().nullable().optional(),
})

export const CameraBatteryTimestampSchema = z.object({
  utc: z.string().nullable().optional(),
  unix_ns: z.union([z.string(), z.number()]).nullable().optional(),
  monotonic_ns: z.union([z.string(), z.number()]).nullable().optional(),
})

export const CameraBatterySchema = z.object({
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

export const CameraDescriptorSchema = z.object({
  camera_id: z.string(),
  enabled: z.boolean().optional(),
  model: z.string().nullable().optional(),
  driver: z.string().nullable().optional(),
  serial: z.string().nullable().optional(),
  full_serial: z.string().nullable().optional(),
  firmware: z.string().nullable().optional(),
  role: z.string().nullable().optional(),
  connected: z.boolean().optional(),
  ip: z.string().nullable().optional(),
  recording: z.boolean().optional(),
  streaming: z.boolean().optional(),
  stream: CameraStreamDescriptorSchema.nullable().optional(),
  notes: z.string().nullable().optional(),
  battery: CameraBatterySchema.nullable().optional(),
  battery_percent: z.number().nullable().optional(),
  nx_online: z.boolean().optional(),
  webrtc_url: z.string().nullable().optional(),
})

export const CameraListResponseSchema = z.array(CameraDescriptorSchema)

export type CameraStreamDescriptor = z.infer<typeof CameraStreamDescriptorSchema>
export type CameraBattery = z.infer<typeof CameraBatterySchema>
export type CameraDescriptor = z.infer<typeof CameraDescriptorSchema>
export type CameraListResponse = z.infer<typeof CameraListResponseSchema>
