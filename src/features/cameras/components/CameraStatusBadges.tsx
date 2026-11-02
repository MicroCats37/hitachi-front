import { StatusBadge } from '@/components'
import { useCameraList } from '@/features/cameras/hooks'

/**
 * The camera badges of the header strip. They live in the cameras feature
 * because the camera catalogue does; the layout composes them next to the
 * system strip.
 */
export function CameraStatusBadges() {
  const cameras = useCameraList()

  return (
    <>
      {(cameras.data ?? []).map((camera) => (
        <StatusBadge key={camera.id} label={camera.label} state={camera.state} />
      ))}
    </>
  )
}
