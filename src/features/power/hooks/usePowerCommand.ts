import { useMutation } from '@tanstack/react-query'

import type { PowerCommandResponse } from '@/features/power/schemas'
import { requestPowerShutdown } from '@/features/power/services'
import type { PowerShutdownRequest } from '@/features/power/types'
import type { NormalizedError } from '@/lib/error-handler'

/**
 * The power command. It never invalidates a query: the machine it shuts down
 * is the one serving the console.
 */
export function usePowerCommand() {
  return useMutation<PowerCommandResponse, NormalizedError, PowerShutdownRequest>({
    mutationFn: (request: PowerShutdownRequest) => requestPowerShutdown(request),
    retry: 0,
  })
}
