import { type ReactNode } from 'react'

type PanelCardProps = {
  title: string
  description?: string
  children: ReactNode
  action?: ReactNode
}

export function PanelCard({ title, description, children, action }: PanelCardProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 text-card-foreground">
      <header className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{title}</h2>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}
