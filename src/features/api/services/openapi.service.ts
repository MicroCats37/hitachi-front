import { apiUrl } from '@/config/environment'
import { OpenApiDocumentSchema, type OpenApiDocument } from '@/features/api/schemas'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

/**
 * The live surface of the AGX Core.
 *
 * Reading the document instead of a hand-written list means the explorer
 * always shows what the backend actually exposes - including the endpoints
 * the console itself does not use yet.
 */
export async function fetchOpenApiDocument(): Promise<OpenApiDocument> {
  const response = await httpClient.get<unknown>(apiUrl('/openapi.json'))

  return parseWithSchema(OpenApiDocumentSchema, response.data)
}
