import { createContext } from 'react'

export type CaptureTitleContextValue = {
  title: string
  setTitle: (title: string) => void
}

export const CaptureTitleContext = createContext<CaptureTitleContextValue | null>(null)
