export const mapKeys = {
  all: ['map'] as const,
  trail: (limit: number) => [...mapKeys.all, 'trail', limit] as const,
}
