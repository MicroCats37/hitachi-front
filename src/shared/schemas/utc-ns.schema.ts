import { z } from 'zod'

/**
 * Timestamps travel as strings so nanosecond precision survives the JSON
 * boundary (S-08).
 *
 * A numeric value is accepted for robustness, but it is already imprecise by
 * the time it reaches the browser: `JSON.parse` rounds any value above
 * `Number.MAX_SAFE_INTEGER`, and Zod v4 rejects it as an unsafe integer. The
 * backend must serialize these timestamps as JSON strings.
 */
export const UtcNsSchema = z.union([z.string(), z.number()]).transform(String)
