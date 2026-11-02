/**
 * The `BigInt` conversion stays inside this helper: the rest of the
 * application only ever sees strings (S-09, S-11).
 */
export function compareUtcNs(a: string, b: string): number {
  try {
    const left = BigInt(a)
    const right = BigInt(b)

    if (left < right) {
      return -1
    }

    if (left > right) {
      return 1
    }

    return 0
  } catch {
    return a.localeCompare(b)
  }
}

export function utcNsToIso(utcNs: string): string {
  try {
    const milliseconds = BigInt(utcNs) / 1_000_000n

    return new Date(Number(milliseconds)).toISOString()
  } catch {
    return utcNs
  }
}

/** Subtracts a nanosecond delta from a nanosecond timestamp. */
export function subtractNs(utcNs: string, deltaNs: string): string {
  try {
    return (BigInt(utcNs) - BigInt(deltaNs)).toString()
  } catch {
    return utcNs
  }
}

/** The midpoint of two nanosecond timestamps, used by the range search. */
export function midpointNs(a: string, b: string): string {
  try {
    return ((BigInt(a) + BigInt(b)) / 2n).toString()
  } catch {
    return a
  }
}

/** The later of two nanosecond timestamps. */
export function maxUtcNs(a: string, b: string): string {
  return compareUtcNs(a, b) >= 0 ? a : b
}
