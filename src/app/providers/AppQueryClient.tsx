import { QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'

import { createQueryClient } from '@/lib/query-client'

type AppQueryClientProps = {
  children: ReactNode
}

export function AppQueryClient({ children }: AppQueryClientProps) {
  const [queryClient] = useState(createQueryClient)

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
