import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type VideoLibraryFilterCamera = {
  id: string
  label: string
}

type VideoFiltersProps = {
  cameras: VideoLibraryFilterCamera[]
  cameraId: string
  limit: number
  onCameraIdChange: (cameraId: string) => void
  onLimitChange: (limit: number) => void
}

const LIMIT_OPTIONS = [25, 50, 100, 200]

/**
 * The catalog filters. The camera list comes from the camera catalogue, so
 * the filter can never offer a camera that does not exist.
 */
export function VideoFilters({
  cameras,
  cameraId,
  limit,
  onCameraIdChange,
  onLimitChange,
}: VideoFiltersProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1.5">
        <Label htmlFor="video-filter-camera">Camera</Label>
        <Select onValueChange={onCameraIdChange} value={cameraId || 'all'}>
          <SelectTrigger className="w-full min-w-40" id="video-filter-camera">
            <SelectValue placeholder="All cameras" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All cameras</SelectItem>
            {cameras.map((camera) => (
              <SelectItem key={camera.id} value={camera.id}>
                {camera.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="video-filter-limit">Results</Label>
        <Select onValueChange={(value) => onLimitChange(Number(value))} value={String(limit)}>
          <SelectTrigger className="w-full min-w-28" id="video-filter-limit">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LIMIT_OPTIONS.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
