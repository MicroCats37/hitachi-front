export const pantographKeys = {
  all: ['pantograph'] as const,
  status: (cameraId: string) => [...pantographKeys.all, 'status', cameraId] as const,
}
