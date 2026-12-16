import { useState } from 'react'

import { useMutation, useQueryClient } from '@tanstack/react-query'

import {
  startPantographWorker,
  stopPantographWorker,
} from '@/features/pantograph/services'
import type { NormalizedError } from '@/lib/error-handler'

import { pantographKeys } from './queries'

/**
 * Start and stop the pantograph worker of one camera.
 *
 * The revision counter busts the cache of the `<img>` feed: without it the
 * browser would keep the last frame of the previous stream on screen.
 */
export function usePantographControl(cameraId: string | null | undefined) {
  const queryClient = useQueryClient()
  const [revision, setRevision] = useState(0)

  const invalidate = () => {
    void queryClient.invalidateQueries({
      queryKey: pantographKeys.status(cameraId ?? ''),
    })
  }

  const start = useMutation({
    mutationFn: (variables: { sourceFile?: string | null } = {}) =>
      startPantographWorker(cameraId as string, variables.sourceFile),
    onSuccess: () => {
      setRevision((value) => value + 1)
      invalidate()
    },
  })

  const stop = useMutation({
    mutationFn: () => stopPantographWorker(cameraId as string),
    onSuccess: () => {
      setRevision((value) => value + 1)
      invalidate()
    },
  })

  return {
    revision,
    start,
    stop,
    isPending: start.isPending || stop.isPending,
    error: (start.error ?? stop.error) as NormalizedError | null,
  }
}
