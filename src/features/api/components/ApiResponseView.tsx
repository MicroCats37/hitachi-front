type ApiResponseViewProps = {
  status: number
  ok: boolean
  durationMs: number
  contentType: string | null
  body: string
}

/**
 * The answer of the device, as it came. The body is pretty-printed when it is
 * JSON and shown raw otherwise.
 */
export function ApiResponseView({
  status,
  ok,
  durationMs,
  contentType,
  body,
}: ApiResponseViewProps) {
  let pretty = body

  try {
    pretty = JSON.stringify(JSON.parse(body), null, 2)
  } catch {
    pretty = body
  }

  return (
    <div className="mt-2 rounded-md border border-border">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-3 py-1.5">
        <span
          className={`inline-flex h-5 items-center rounded px-2 text-[0.7rem] font-semibold ring-1 ${
            ok
              ? 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30'
              : 'bg-rose-400/15 text-rose-300 ring-rose-400/30'
          }`}
        >
          {status}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">{durationMs} ms</span>
        {contentType ? (
          <span className="text-xs text-muted-foreground">{contentType}</span>
        ) : null}
      </div>
      <pre className="max-h-80 overflow-auto p-3 text-xs whitespace-pre-wrap break-words text-muted-foreground">
        {pretty}
      </pre>
    </div>
  )
}
