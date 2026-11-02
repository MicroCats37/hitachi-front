import type { NormalizedError } from '@/lib/error-handler'

export function describeStatusError(error: NormalizedError | null | undefined): string {
  if (!error) {
    return 'The device returned an unexpected error'
  }

  if (error.kind === 'contract') {
    return `${error.message} (${error.issues.join(', ')})`
  }

  return error.message
}
