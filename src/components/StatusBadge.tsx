import type { ServiceState } from '@/shared/types'

type StatusBadgeProps = {
  label: string
  state: ServiceState
}

const statusText: Record<ServiceState, string> = {
  online: 'ONLINE',
  degraded: 'DEGRADED',
  offline: 'OFFLINE',
  unknown: 'UNKNOWN',
  blocked: 'BLOCKED',
  disabled: 'DISABLED',
  'no-stream': 'NO STREAM',
}

const statusStyles: Record<ServiceState, string> = {
  online:
    'bg-emerald-500/15 text-emerald-700 ring-emerald-600/30 dark:text-emerald-300 dark:ring-emerald-400/30',
  degraded:
    'bg-amber-500/15 text-amber-700 ring-amber-600/30 dark:text-amber-300 dark:ring-amber-400/30',
  offline:
    'bg-rose-500/15 text-rose-700 ring-rose-600/30 dark:text-rose-300 dark:ring-rose-400/30',
  unknown:
    'bg-slate-500/15 text-slate-700 ring-slate-600/30 dark:text-slate-300 dark:ring-slate-400/30',
  blocked:
    'bg-violet-500/15 text-violet-700 ring-violet-600/30 dark:text-violet-300 dark:ring-violet-400/30',
  disabled:
    'bg-slate-500/15 text-slate-700 ring-slate-600/30 dark:text-slate-300 dark:ring-slate-400/30',
  'no-stream':
    'bg-sky-500/15 text-sky-700 ring-sky-600/30 dark:text-sky-300 dark:ring-sky-400/30',
}

export function StatusBadge({ label, state }: StatusBadgeProps) {
  const text = statusText[state]

  return (
    <span
      aria-label={`${label}: ${text.toLowerCase()}`}
      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${statusStyles[state]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{text}</span>
    </span>
  )
}
