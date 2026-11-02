import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useCameraControl, useCameraVideoSettings } from '@/features/cameras/hooks'
import type { CameraVideoSettingsResponse } from '@/features/cameras/schemas'
import type { CameraView } from '@/features/cameras/types'
import {
  buildSettingsUpdate,
  normalizeFps,
  normalizeHypersmooth,
  normalizeLens,
  normalizeResolution,
  VIDEO_FPS_OPTIONS,
  VIDEO_HYPERSMOOTH_LABELS,
  VIDEO_HYPERSMOOTH_OPTIONS,
  VIDEO_LENS_LABELS,
  VIDEO_LENS_OPTIONS,
  VIDEO_RESOLUTION_LABELS,
  VIDEO_RESOLUTION_OPTIONS,
} from '@/features/cameras/utils'

type CameraSettingsDialogProps = {
  camera: CameraView
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * The video configuration of a camera. The current values are read from the
 * camera before the controls are enabled, and only the fields the operator
 * changed are sent back - the GoPro rejects unsupported combinations and the
 * NX rejects unknown fields.
 */
export function CameraSettingsDialog({ camera, open, onOpenChange }: CameraSettingsDialogProps) {
  const settings = useCameraVideoSettings(camera.id)
  const { saveSettings } = useCameraControl()

  const current = settings.data

  const save = (update: Parameters<typeof buildSettingsUpdate>[1]) => {
    const payload = buildSettingsUpdate(
      {
        resolution: current?.resolution ?? null,
        fps: current?.fps ?? null,
        lens: current?.lens ?? null,
        hypersmooth: current?.hypersmooth ?? null,
        gps: current?.gps ?? null,
      },
      update,
    )

    if (Object.keys(payload).length === 0) {
      onOpenChange(false)

      return
    }

    saveSettings.mutate({ cameraId: camera.id, update: payload })
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Video settings - {camera.label}</DialogTitle>
          <DialogDescription>
            Read from the camera. Only the changed fields are written back.
          </DialogDescription>
        </DialogHeader>

        {settings.isError ? (
          <p className="text-xs text-destructive" role="alert">
            {settings.error.message}
          </p>
        ) : null}

        {settings.isPending ? <p className="text-sm text-muted-foreground">Reading...</p> : null}

        {current ? (
          <CameraSettingsForm
            camera={camera}
            current={current}
            pending={saveSettings.isPending}
            onSave={save}
          />
        ) : null}

        {saveSettings.isError ? (
          <p className="text-xs text-destructive" role="alert">
            {saveSettings.error.message}
          </p>
        ) : null}

        <DialogFooter>
          <Button
            disabled={saveSettings.isPending}
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type CameraSettingsFormProps = {
  camera: CameraView
  current: CameraVideoSettingsResponse
  pending: boolean
  onSave: (draft: Parameters<typeof buildSettingsUpdate>[1]) => void
}

/**
 * The form owns its draft. It is mounted only once the settings have been
 * read, so the initial values come from the camera and no effect is needed
 * to keep them in sync.
 */
function CameraSettingsForm({ camera, current, pending, onSave }: CameraSettingsFormProps) {
  const [resolution, setResolution] = useState(normalizeResolution(current.resolution))
  const [fps, setFps] = useState(String(normalizeFps(current.fps)))
  const [lens, setLens] = useState(normalizeLens(current.lens))
  const [hypersmooth, setHypersmooth] = useState(normalizeHypersmooth(current.hypersmooth))
  const [gps, setGps] = useState(current.gps === true)

  const resolutionOptions =
    resolution && !VIDEO_RESOLUTION_OPTIONS.includes(resolution as never)
      ? [resolution, ...VIDEO_RESOLUTION_OPTIONS]
      : VIDEO_RESOLUTION_OPTIONS
  const lensOptions =
    lens && !VIDEO_LENS_OPTIONS.includes(lens as never) ? [lens, ...VIDEO_LENS_OPTIONS] : VIDEO_LENS_OPTIONS
  const hypersmoothOptions =
    hypersmooth && !VIDEO_HYPERSMOOTH_OPTIONS.includes(hypersmooth as never)
      ? [hypersmooth, ...VIDEO_HYPERSMOOTH_OPTIONS]
      : VIDEO_HYPERSMOOTH_OPTIONS

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor={`resolution-${camera.id}`}>Resolution</Label>
          <Select onValueChange={setResolution} value={resolution}>
            <SelectTrigger className="w-full" id={`resolution-${camera.id}`}>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {resolutionOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {VIDEO_RESOLUTION_LABELS[option] ?? option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`fps-${camera.id}`}>Frame rate</Label>
          <Select onValueChange={setFps} value={fps}>
            <SelectTrigger className="w-full" id={`fps-${camera.id}`}>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {VIDEO_FPS_OPTIONS.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option} fps
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`lens-${camera.id}`}>Lens</Label>
          <Select onValueChange={setLens} value={lens}>
            <SelectTrigger className="w-full" id={`lens-${camera.id}`}>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {lensOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {VIDEO_LENS_LABELS[option] ?? option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`hypersmooth-${camera.id}`}>HyperSmooth</Label>
          <Select onValueChange={setHypersmooth} value={hypersmooth}>
            <SelectTrigger className="w-full" id={`hypersmooth-${camera.id}`}>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {hypersmoothOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {VIDEO_HYPERSMOOTH_LABELS[option] ?? option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
        <Label htmlFor={`gps-${camera.id}`}>GPS metadata</Label>
        <Switch checked={gps} id={`gps-${camera.id}`} onCheckedChange={setGps} />
      </div>

      <Button
        className="w-full"
        disabled={pending}
        type="button"
        onClick={() => onSave({ resolution, fps: Number(fps), lens, hypersmooth, gps })}
      >
        {pending ? 'Applying...' : 'Apply'}
      </Button>
    </div>
  )
}
