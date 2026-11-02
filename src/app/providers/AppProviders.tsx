import { RouterProvider } from 'react-router'

import { router } from '@/app/router'
import { TooltipProvider } from '@/components/ui/tooltip'
import { TelemetryProvider } from '@/features/telemetry/providers'

import { AppQueryClient } from './AppQueryClient'

export function AppProviders() {
  return (
    <AppQueryClient>
      <TooltipProvider>
        <TelemetryProvider>
          <RouterProvider router={router} />
        </TelemetryProvider>
      </TooltipProvider>
    </AppQueryClient>
  )
}
