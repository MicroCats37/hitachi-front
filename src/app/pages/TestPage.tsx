import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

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

type TestStreamStatus = { running: boolean; path: string; rtsp_url: string }

async function fetchTestStream(): Promise<TestStreamStatus> {
  const response = await httpClient.get<unknown>(
    apiUrl('/api/v1/pantograph/test-stream/status'),
  )

  return response.data as TestStreamStatus
}

async function startTestStream(): Promise<void> {
  await httpClient.post(apiUrl('/api/v1/pantograph/test-stream/start'))
}

async function stopTestStream(): Promise<void> {
  await httpClient.post(apiUrl('/api/v1/pantograph/test-stream/stop'))
}

/**
 * Validate the pantograph worker over RTSP without a live camera.
 *
 * "Activate flow" publishes a looping test stream to a dedicated MediaMTX
 * path and starts the worker against it over RTSP. "Stop flow" stops both.
 * The raw source and the processed output are shown side by side, so the
 * operator sees the input and what the worker makes of it.
 */
export function TestPage() {
  const queryClient = useQueryClient()

  const stream = useQuery({
    queryKey: ['test-stream'],
    queryFn: fetchTestStream,
    refetchInterval: 2000,
  })
  const status = usePantographStatus(TEST_CAMERA)
  const state = status.data?.source_state ?? 'stopped'
  const revision = useFeedRevision(`${state}|${status.data?.last_error ?? ''}`)

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['test-stream'] })
    void queryClient.invalidateQueries({ queryKey: ['pantograph'] })
  }

  const activate = useMutation({
    mutationFn: async () => {
      await startTestStream()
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

      <div className="mb-4 flex flex-wrap gap-3">
        <Button
          disabled={running || activate.isPending}
          onClick={() => activate.mutate()}
        >
          {activate.isPending ? 'Starting...' : 'Activate flow'}
        </Button>
        <Button
          disabled={!running || stop.isPending}
          variant="outline"
          onClick={() => stop.mutate()}
        >
          {stop.isPending ? 'Stopping...' : 'Stop flow'}
        </Button>
      </div>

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
