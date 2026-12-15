import { useMemo } from 'react'

import { useVideoLibrary } from './useVideoLibrary'

/**
 * The names of the clips that are already in the AGX catalog.
 *
 * The camera card and the catalog are two different lists, and the clock of
 * the camera can be out of sync, so the date of a file is not a reliable way
 * to tell what is already centralized. The catalog itself is: whatever is in
 * it has been transferred.
 */
export function useTransferredVideoNames(): Set<string> {
  const catalog = useVideoLibrary('', 500)

  return useMemo(() => {
    const names = new Set<string>()

    for (const item of catalog.data?.items ?? []) {
      if (item.filename) {
        names.add(item.filename)
      }
    }

    return names
  }, [catalog.data])
}
