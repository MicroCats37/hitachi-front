import { useContext } from 'react'

import { CaptureTitleContext } from './capture-title-context'

export function useCaptureTitle() {
  const value = useContext(CaptureTitleContext)

  if (!value) {
    throw new Error('useCaptureTitle must be used within CaptureTitleProvider')
  }

  return value
}
