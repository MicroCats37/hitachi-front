import { apiUrl } from '@/config/environment'
import { PowerCommandResponseSchema } from '@/features/power/schemas'
import type { PowerShutdownRequest } from '@/features/power/types'
import { parseWithSchema } from '@/lib/error-handler'
import { httpClient } from '@/lib/http-client'

/**
 * Asks the AGX to power a machine down.
 *
 * The command travels from the console to the AGX, and from there to the
 * machine: `raspberry` goes AGX → NX → Raspberry, `nx` goes AGX → NX, and
 * `agx` is executed locally. The device checks the word `SHUTDOWN` in the
 * body, and that word is also the operator's confirmation in the console.
 *
 * The endpoints carry **no API key**, so the console stores none.
 */
export async function requestPowerShutdown(
  request: PowerShutdownRequest,
) {
  const response = await httpClient.post<unknown>(
    apiUrl(`/api/v1/system/power/${encodeURIComponent(request.target)}`),
    {
      confirm: 'SHUTDOWN',
      reason: request.reason,
      force: request.force,
    },
  )

  return parseWithSchema(PowerCommandResponseSchema, response.data)
}
