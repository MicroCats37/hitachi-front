export const statusKeys = {
  all: ['status'] as const,
  health: () => [...statusKeys.all, 'health'] as const,
  sensorsHealth: () => [...statusKeys.all, 'sensors-health'] as const,
  storageStatus: () => [...statusKeys.all, 'storage-status'] as const,
}
