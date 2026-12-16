export const pantographKeys = {
  all: ['pantograph'] as const,
  cameras: () => [...pantographKeys.all, 'cameras'] as const,
  status: (cameraId: string) => [...pantographKeys.all, 'status', cameraId] as const,
  calibration: (cameraId: string) =>
    [...pantographKeys.all, 'calibration', cameraId] as const,
}
