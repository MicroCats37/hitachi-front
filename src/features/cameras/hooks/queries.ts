export const cameraKeys = {
  all: ['cameras'] as const,
  list: () => [...cameraKeys.all, 'list'] as const,
  state: (cameraId: string) => [...cameraKeys.all, 'state', cameraId] as const,
  battery: (cameraId: string) => [...cameraKeys.all, 'battery', cameraId] as const,
  streamStatus: (cameraId: string) => [...cameraKeys.all, 'stream-status', cameraId] as const,
  videoSettings: (cameraId: string) => [...cameraKeys.all, 'video-settings', cameraId] as const,
  media: (cameraId: string) => [...cameraKeys.all, 'media', cameraId] as const,
  mediaLatest: (cameraId: string) => [...cameraKeys.all, 'media-latest', cameraId] as const,
}
