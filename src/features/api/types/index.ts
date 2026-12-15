import type { OpenApiOperation, OpenApiParameter } from '@/features/api/schemas'

export type ApiEndpoint = {
  /** `GET`, `POST`, `PUT` or `DELETE`. */
  method: string
  /** The path as the document declares it, with its `{placeholders}`. */
  path: string
  operation: OpenApiOperation
  parameters: OpenApiParameter[]
}

export type ApiSurface = {
  id: string
  label: string
  description: string
  endpoints: ApiEndpoint[]
}
