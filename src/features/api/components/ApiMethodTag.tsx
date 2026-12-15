type ApiMethodTagProps = {
  method: string
}

const METHOD_STYLES: Record<string, string> = {
  GET: 'bg-sky-400/15 text-sky-300 ring-sky-400/30',
  POST: 'bg-amber-400/15 text-amber-300 ring-amber-400/30',
  PUT: 'bg-violet-400/15 text-violet-300 ring-violet-400/30',
  DELETE: 'bg-rose-400/15 text-rose-300 ring-rose-400/30',
  PATCH: 'bg-violet-400/15 text-violet-300 ring-violet-400/30',
}

/**
 * The method of an endpoint, as a tag. The colour is redundant: the method is
 * written on it (A-01).
 */
export function ApiMethodTag({ method }: ApiMethodTagProps) {
  return (
    <span
      className={`inline-flex h-5 w-16 shrink-0 items-center justify-center rounded text-[0.7rem] font-semibold ring-1 ${METHOD_STYLES[method] ?? 'bg-muted text-muted-foreground ring-border'}`}
    >
      {method}
    </span>
  )
}
