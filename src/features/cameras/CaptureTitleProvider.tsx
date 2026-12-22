import { useState } from 'react'
import type { ReactNode } from 'react'

import { CaptureTitleContext } from './capture-title-context'

export function CaptureTitleProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState('')

  return (
    <CaptureTitleContext.Provider value={{ title, setTitle }}>
      {children}
    </CaptureTitleContext.Provider>
  )
}
