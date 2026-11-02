export const videoKeys = {
  all: ['videos'] as const,
  list: (cameraId: string, limit: number) => [...videoKeys.all, 'list', cameraId, limit] as const,
  detail: (videoId: string) => [...videoKeys.all, 'detail', videoId] as const,
}
