export const historyKeys = {
  all: ['history'] as const,
  range: (measurement: string) => [...historyKeys.all, 'range', measurement] as const,
  series: (metricId: string, fromNs: string, toNs: string, limit: number) =>
    [...historyKeys.all, 'series', metricId, fromNs, toNs, limit] as const,
}
