import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { PageHeader, PanelCard } from '@/components'
import { Button } from '@/components/ui/button'
import { apiUrl } from '@/config/environment'
import { CameraPlayer } from '@/features/cameras/components'
import { PantographPreview } from '@/features/pantograph/components'
import { useFeedRevision, usePantographStatus } from '@/features/pantograph/hooks'
import {
  startPantographWorker,
  stopPantographWorker,
} from '@/features/pantograph/services'
import { httpClient } from '@/lib/http-client'

/** The dedicated MediaMTX path of the looping test stream. */
const TEST_PATH = 'gopro_test_cam1'
/** The worker camera that consumes it over RTSP. */
const TEST_CAMERA = 'test_cam1'

type TestStreamStatus = {
  running: boolean
  path: string
  rtsp_url: string
  clip?: string | null
}

async function fetchTestStream(): Promise<TestStreamStatus> {
  const response = await httpClient.get<unknown>(
    apiUrl('/api/v1/pantograph/test-stream/status'),
  )

  return response.data as TestStreamStatus
}

async function fetchTestClips(): Promise<string[]> {
  const response = await httpClient.get<unknown>(
    apiUrl('/api/v1/pantograph/test-stream/clips'),
  )
  const data = response.data as { clips?: string[] }

  return data.clips ?? []
}

async function startTestStream(clip?: string | null): Promise<void> {
  await httpClient.post(
    apiUrl('/api/v1/pantograph/test-stream/start'),
    clip ? { clip } : undefined,
  )
}

async function stopTestStream(): Promise<void> {
  await httpClient.post(apiUrl('/api/v1/pantograph/test-stream/stop'))
}

/**
 * Validate the pantograph worker over RTSP without a live camera.
 *
 * "Activate flow" publishes a looping test stream to a dedicated MediaMTX
 * path and starts the worker against it over RTSP. "Stop flow" stops both.
 * The clip is chosen from the test-clip directory of the AGX and is always
 * published at 1280x720, whatever the resolution of the file on disk.
 */
export function TestPage() {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState('')

  const stream = useQuery({
    queryKey: ['test-stream'],
    queryFn: fetchTestStream,
    refetchInterval: 2000,
  })
  const clips = useQuery({
    queryKey: ['test-clips'],
    queryFn: fetchTestClips,
  })
  const status = usePantographStatus(TEST_CAMERA)
  const state = status.data?.source_state ?? 'stopped'
  const revision = useFeedRevision(`${state}|${status.data?.last_error ?? ''}`)

  const options = clips.data ?? []
  const current = selected || stream.data?.clip || options[0] || ''

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['test-stream'] })
    void queryClient.invalidateQueries({ queryKey: ['pantograph'] })
  }

  const activate = useMutation({
    mutationFn: async () => {
      await startTestStream(current || null)
      await startPantographWorker(TEST_CAMERA)
    },
    onSuccess: refresh,
  })

  const stop = useMutation({
    mutationFn: async () => {
      await stopPantographWorker(TEST_CAMERA)
      await stopTestStream()
    },
    onSuccess: refresh,
  })

  const running = stream.data?.running === true

  return (
    <>
      <PageHeader
        description="Validate the pantograph worker over RTSP with a looping test stream: the raw source and the processed output, side by side."
        title="RTSP test"
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Button
          disabled={running || activate.isPending}
          onClick={() => activate.mutate()}
        >
          {activate.isPending ? 'Starting...' : 'Activate flow'}
        </Button>
        <Button
          disabled={!running || stop.isPending}
          onClick={() => stop.mutate()}
          variant="outline"
        >
          {stop.isPending ? 'Stopping...' : 'Stop flow'}
        </Button>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Clip</span>
          <select
            className="rounded-md border border-border bg-background px-2 py-1 text-sm"
            disabled={running || clips.isPending}
            onChange={(event) => setSelected(event.target.value)}
            value={current}
          >
            {options.length === 0 ? (
              <option value="">Sin clips (fuente sintética)</option>
            ) : null}
            {options.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {clips.isError ? (
        <p className="mb-4 text-sm text-destructive" role="alert">
          {clips.error.message}
        </p>
      ) : null}
      {activate.isError ? (
        <p className="mb-4 text-sm text-destructive" role="alert">
          {activate.error.message}
        </p>
      ) : null}
      {stop.isError ? (
        <p className="mb-4 text-sm text-destructive" role="alert">
          {stop.error.message}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <PanelCard
          description="The RTSP source as it enters MediaMTX."
          title="Raw source"
        >
          <CameraPlayer
            active={running}
            label="Test source"
            path={TEST_PATH}
            publishing={running}
          />
        </PanelCard>

        <PanelCard
          description="What the worker outputs (ROI, lines, marker)."
          title="Processed"
        >
          <PantographPreview
            cameraId={TEST_CAMERA}
            label={TEST_CAMERA}
            revision={revision}
            state={state}
          />
        </PanelCard>
      </div>
    </>
  )
}
