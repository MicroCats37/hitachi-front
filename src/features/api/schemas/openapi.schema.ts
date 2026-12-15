import { z } from 'zod'

/**
 * Tolerant: the OpenAPI document of the AGX grows with every release and
 * only the parts the explorer renders are modelled. The response schemas are
 * empty on the server side, so there is nothing else to read.
 *
 * Source: GET http://<AGX>:8000/openapi.json
 */
export const OpenApiParameterSchema = z.object({
  name: z.string(),
  in: z.enum(['path', 'query', 'header', 'cookie']).optional(),
  required: z.boolean().optional(),
  description: z.string().nullable().optional(),
  schema: z
    .object({
      type: z.string().optional(),
      default: z.unknown().optional(),
      enum: z.array(z.unknown()).optional(),
    })
    .nullable()
    .optional(),
})

export const OpenApiOperationSchema = z.object({
  summary: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  operationId: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  parameters: z.array(OpenApiParameterSchema).optional(),
  requestBody: z
    .object({
      required: z.boolean().optional(),
      description: z.string().nullable().optional(),
      content: z.record(z.string(), z.unknown()).optional(),
    })
    .optional(),
  responses: z
    .record(
      z.string(),
      z.object({
        description: z.string().nullable().optional(),
      }),
    )
    .optional(),
})

export const OpenApiDocumentSchema = z.object({
  openapi: z.string().optional(),
  info: z
    .object({
      title: z.string().optional(),
      version: z.string().optional(),
      description: z.string().optional(),
    })
    .optional(),
  paths: z.record(z.string(), z.record(z.string(), OpenApiOperationSchema)).optional(),
})

export type OpenApiParameter = z.infer<typeof OpenApiParameterSchema>
export type OpenApiOperation = z.infer<typeof OpenApiOperationSchema>
export type OpenApiDocument = z.infer<typeof OpenApiDocumentSchema>
