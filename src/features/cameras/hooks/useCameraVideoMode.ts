import { useQuery } from '@tanstack/react-query'

import { fetchCameraVideoSettings } from '@/features/cameras/services'
import type { CameraVideoSettingsResponse } from '@/features/cameras/schemas'

export function videoModeKey(cameraId: string) {
  return ['cameras', 'video-mode', cameraId] as const
}

/**
 * The video mode the camera is actually in.
 *
 * The preview is published at 720p whatever this says, so this is the mode a
 * **recording** would use. The operator needs it before pressing record: the
 * recording presets set it, and the stream does not.
 */
export function useCameraVideoMode(cameraId: string | null | undefined) {
  return useQuery({
    queryKey: videoModeKey(cameraId ?? ''),
    queryFn: () => fetchCameraVideoSettings(cameraId ?? ''),
    enabled: Boolean(cameraId),
    // The mode only changes when a preset is applied, so it is read when the
    // card asks for it and then kept.
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    retry: 0,
  })
}

export type { CameraVideoSettingsResponse }
